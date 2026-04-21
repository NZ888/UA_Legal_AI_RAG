//TODO: debug points logic
/*TESTED AND VERIFY DOCUMENTS(name - regEx):
 КОНСТИТУЦІЯ УКРАЇНИ - 254к/96-ВР
 */
import { Injectable } from "@nestjs/common";
import crypto from "crypto";
import romans from "romans";
import {
  ArticleChunk,
  ArticlePartChunk,
  ChapterChunk,
  ChunkResult,
  Header,
  PointChunk,
  SectionChunk,
} from "./types/types";

import {
  articlePartRegEx,
  articleRegEx,
  chapterRegEx,
  pointRegEx,
  sectionRegEx,
} from "./regEx/regExConstants";
import { ChunkType } from '../../../generated/prisma/enums';

@Injectable()
export class ChunkingService {
  chunk(text: string): ChunkResult {
    // D - Document(Документ); S - Section(Розділ); C - Chapter(Глава); A - Article(Стаття); AP - Article Part(Частина статті / пункт)
    //if document hierarchy: D > S > C > A > AP
    const sectionHeaders: Header[] = this.collectHeaders(text, sectionRegEx);
    if (sectionHeaders.length > 0) {
      return this.chunkDocumentWithSections(text, sectionHeaders);
    }

    //if document hierarchy: D > C > A > AP
    const chapterHeaders: Header[] = this.collectHeaders(text, chapterRegEx);
    if (chapterHeaders.length > 0) {
      return this.chunkDocumentWithChapters(text, chapterHeaders);
    }

    return this.chunkArticlesBlock(text);
  }

  private chunkDocumentWithSections(text: string, sectionHeaders: Header[]): ChunkResult {
    const rawSections = this.splitByHeaders(text, sectionHeaders, sectionRegEx);

    const sections: SectionChunk[] = [];
    const chapters: ChapterChunk[] = [];
    const articles: ArticleChunk[] = [];
    const articleParts: ArticlePartChunk[] = [];

    rawSections.forEach((rawSection, sectionOrderIndex) => {
      const sectionInRomanNumerals = rawSection.number;
      const sectionNumber = romans.deromanize(sectionInRomanNumerals);

      const sectionChunk: SectionChunk = {
        sectionNumber,
        sectionInRomanNumerals,
        path: `Розділ ${sectionInRomanNumerals}`,
        type: "SECTION",
        sectionText: rawSection.content,
        sectionOrderIndex,
        chapters: [],
        articles: [],
      };

      const chapterHeaders = this.collectHeaders(rawSection.content, chapterRegEx);

      if (chapterHeaders.length > 0) {
        const nestedResult = this.chunkDocumentWithChapters(
          rawSection.content,
          chapterHeaders,
          sectionChunk.path
        );

        if (nestedResult.chapters !== undefined) {
          sectionChunk.chapters?.push(...nestedResult.chapters);
          chapters.push(...nestedResult.chapters);
          articles.push(...nestedResult.articles);
          articleParts.push(...nestedResult.articleParts);
        }
      }

      const nestedResult = this.chunkArticlesBlock(rawSection.content, sectionChunk.path);

      sectionChunk.articles.push(...nestedResult.articles);
      sections.push(sectionChunk);
      articles.push(...nestedResult.articles);
      articleParts.push(...nestedResult.articleParts);
    });

    return {
      sections,
      articles,
      articleParts,
      chapters,
    };
  }

  private chunkDocumentWithChapters(
    text: string,
    chapterHeaders: Header[],
    parentPath: string = ""
  ): ChunkResult {
    const rawChapter = this.splitByHeaders(text, chapterHeaders, chapterRegEx);
    const chapters: ChapterChunk[] = [];
    const articles: ArticleChunk[] = [];
    const articleParts: ArticlePartChunk[] = [];

    rawChapter.forEach((rawChapter, chapterOrderIndex) => {
      const chapterNumber = rawChapter.number;
      let chapterInRomanNumerals;

      try {
        chapterInRomanNumerals = romans.deromanize(rawChapter.number);
      } catch (error) {
        chapterInRomanNumerals = null;
      }

      const chapterChunk: ChapterChunk = {
        chapterNumber,
        chapterInRomanNumerals,
        type: "CHAPTER",
        path: `${parentPath} > Глава ${chapterNumber}`,
        chapterText: rawChapter.content,
        chapterOrderIndex,
        title: rawChapter.title,
      };

      chapters.push(chapterChunk);

      const nestedResult = this.chunkArticlesBlock(rawChapter.content, chapterChunk.path);

      articles.push(...nestedResult.articles);
      articleParts.push(...nestedResult.articleParts);
    });

    return {
      chapters,
      articles,
      articleParts,
    };
  }

  private chunkArticlesBlock(text: string, parentPath = ""): ChunkResult {
    const articleHeaders = this.collectHeaders(text, articleRegEx);
    const rawArticles = this.splitByHeaders(text, articleHeaders, articleRegEx);

    const articles: ArticleChunk[] = [];
    const articleParts: ArticlePartChunk[] = [];

    rawArticles.forEach((rawArticle, articleOrderIndex) => {
      const articleNumber = rawArticle.number;
      const articlePath = parentPath
        ? `${parentPath} > Стаття ${articleNumber}`
        : `Стаття ${articleNumber}`;

      const articleChunk: ArticleChunk = {
        articleNumber,
        text: rawArticle.content,
        path: articlePath,
        type: "ARTICLE",
        contentHash: crypto
          .createHash("sha256")
          .update(rawArticle.content, "utf-8")
          .digest("hex"),
        textLength: rawArticle.content.length,
        orderIndex: articleOrderIndex,
        subchunks: [],
        points: [],
      };

      const articlePartHeaders = this.collectHeaders(rawArticle.content, articlePartRegEx);
      const rawArticleParts = this.splitByHeaders(
        rawArticle.content,
        articlePartHeaders,
        articlePartRegEx
      );
      //FIXME: fix this
      if (articlePartHeaders.length > 0) {
        rawArticleParts.forEach((rawArticlePart, articlePartOrderIndex) => {
          if (rawArticlePart.title === ".") {
            const articlePart: ArticlePartChunk = {
              articleNumber,
              articlePartNumber: rawArticlePart.number,
              text: rawArticlePart.content,
              path: `${articlePath} > Частина ${rawArticlePart.number}`,
              type: "ARTICLE_PART",
              textLength: rawArticlePart.content.length,
              articlePartOrderIndex,
              startOffset: rawArticlePart.start,
              endOffset: rawArticlePart.end,
              points: [],
            };

            const pointHeaders = this.collectHeaders(articlePart.text, pointRegEx);
            const rawPoints = this.splitByHeaders(articlePart.text, pointHeaders, pointRegEx);

            rawPoints.forEach((rawPoint, i) => {
              articlePart.points?.push({
                articleNumber,
                pointOrderIndex: i,
                pointNumber: rawPoint.number,
                path: `${articlePart.path} > Пункт ${rawPoint.number}`,
                text: rawPoint.content,
                type: "POINT",
                textLength: rawPoint.content.length,
                startOffset: rawPoint.start,
                endOffset: rawPoint.end,
              });
            });

            articleChunk.subchunks?.push(articlePart);
            articleParts.push(articlePart);
          } else if (rawArticlePart.title === ")") {
            const point: PointChunk = {
              articleNumber,
              pointOrderIndex: articlePartOrderIndex,
              pointNumber: rawArticlePart.number,
              path: `${articlePath} > Пункт ${rawArticlePart.number}`,
              text: rawArticlePart.content,
              type: "POINT",
              textLength: rawArticlePart.content.length,
              startOffset: rawArticlePart.start,
              endOffset: rawArticlePart.end,
            };

            articleChunk.points?.push(point);
          }
        });
      }
      else {
        const pointHeaders = this.collectHeaders(rawArticle.content, pointRegEx);
        const rawPoints = this.splitByHeaders(rawArticle.content, pointHeaders, pointRegEx);

        rawPoints.forEach((rawPoint, i) => {
          articleChunk.points?.push({
            articleNumber,
            pointOrderIndex: i,
            pointNumber: rawPoint.number,
            path: `${articlePath} > Пункт ${rawPoint.number}`,
            text: rawPoint.content,
            type: "POINT",
            textLength: rawPoint.content.length,
            startOffset: rawPoint.start,
            endOffset: rawPoint.end,
          });
        });
      }

      articles.push(articleChunk);
    });

    return {
      articles,
      articleParts,
    };
  }

  private collectHeaders(text: string, regExp: RegExp): Header[] {
    const headers: Header[] = [];

    for (const match of text.matchAll(regExp)) {
      headers.push({
        number: match[1].trim(),
        position: match.index!,
        title: match[2] !== undefined ? match[2].trim() : undefined,
      });
    }

    return headers;
  }

  private splitByHeaders(
    text: string,
    headers: Header[],
    regExp: RegExp
  ): Array<{ number: string; content: string; start: number; end: number; title?: string }> {
    const result: Array<{
      number: string;
      content: string;
      start: number;
      end: number;
      title?: string;
    }> = [];

    for (let i = 0; i < headers.length; i++) {
      const start = headers[i].position;
      const end = headers[i + 1]?.position ?? text.length;

      const content = text
        .slice(start, end)
        .replace(regExp, "")
        .replace(/^[.\s]+/, "")
        .trimEnd();

      result.push({
        number: headers[i].number,
        content,
        start,
        end,
        title: headers[i].title,
      });
    }

    return result;
  }
}