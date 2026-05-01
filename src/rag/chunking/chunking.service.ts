//TODO: debug points logic
/*TESTED AND VERIFY DOCUMENTS(name - regEx):
 КОНСТИТУЦІЯ УКРАЇНИ - 254к/96-ВР
 СІМЕЙНИЙ  КОДЕКС  УКРАЇНИ - 2947-14
 Кодекс законів про працю України - 322-08
 */
import { Injectable } from "@nestjs/common";
import crypto from "crypto";
import romans from "romans";
import {
  ArticleChunk,
  ArticleParagraphChunk,
  ArticlePartChunk,
  ChapterChunk,
  ChunkResult,
  Header,
  SectionChunk,
} from "./types/types";

import {
  articlePartRegEx,
  articleRegEx,
  chapterRegEx,
  pointRegEx,
  sectionRegEx,
  articleParagraphRegEx
} from "./regEx/regExConstants";

@Injectable()
export class ChunkingService {
  private title: string;
  chunk(text: string, documentTitle: string): ChunkResult {
    this.title = documentTitle;
    console.log(this.title)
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
        path: `${this.title} > Розділ ${sectionInRomanNumerals}`,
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
    let chapterOrderIndex = 0
    rawChapter.forEach((rawChapter) => {
      const chapterNumber = rawChapter.number;
      let chapterInRomanNumerals;
      chapterOrderIndex++
      try {
        chapterInRomanNumerals = romans.deromanize(rawChapter.number);
      } catch (error) {
        chapterInRomanNumerals = null;
      }
      if(parentPath === ""){
        parentPath = this.title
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
        : ` Стаття ${articleNumber}`;

      const articleChunk: ArticleChunk = {
        articleNumber,
        text: rawArticle.content,
        embeddingText: rawArticle.embeddingContent,
        path: articlePath,
        type: "ARTICLE",
        contentHash: crypto
          .createHash("sha256")
          .update(rawArticle.embeddingContent, "utf-8")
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

      const pointHeaders = this.collectHeaders(rawArticle.content, pointRegEx);

      if (articlePartHeaders.length > 0) {
        rawArticleParts.forEach((rawArticlePart, articlePartOrderIndex) => {
            const articlePart: ArticlePartChunk = {
              articleNumber,
              articlePartNumber: rawArticlePart.number,
              text: rawArticlePart.content,
              embeddingText: rawArticlePart.embeddingContent,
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
            if(pointHeaders.length > 0){
            rawPoints.forEach((rawPoint, i) => {
              articlePart.points?.push({
                articleNumber,
                pointOrderIndex: i,
                pointNumber: rawPoint.number,
                path: `${articlePart.path} > Пункт ${rawPoint.number}`,
                text: rawPoint.content,
                embeddingText: rawPoint.embeddingContent,
                type: "POINT",
                textLength: rawPoint.content.length,
                startOffset: rawPoint.start,
                endOffset: rawPoint.end,
              });
            });

            articleChunk.subchunks?.push(articlePart);
            articleParts.push(articlePart);
            }
            else {
              articleChunk.subchunks?.push(articlePart);
              articleParts.push(articlePart);
            }
          }
        );
      }
      else {
        const rawPoints = this.splitByHeaders(rawArticle.content, pointHeaders, pointRegEx);

        rawPoints.forEach((rawPoint, i) => {
          articleChunk.points?.push({
            articleNumber,
            pointOrderIndex: i,
            pointNumber: rawPoint.number,
            path: `${articlePath} > Пункт ${rawPoint.number}`,
            text: rawPoint.content,
            embeddingText: rawPoint.embeddingContent,
            type: "POINT",
            textLength: rawPoint.content.length,
            startOffset: rawPoint.start,
            endOffset: rawPoint.end,
          });
        });
      }

      if(articleChunk.textLength > 500 && articlePartHeaders.length === 0 && pointHeaders.length === 0){
        this.chunkParagraphsInArticle(articleChunk)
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

  private splitByHeaders(text: string, headers: Header[], regExp: RegExp): Array<{ number: string; content: string; start: number; end: number; title?: string, embeddingContent: string }> {
    const result: Array<{
      number: string;
      content: string;
      start: number;
      end: number;
      title?: string;
      embeddingContent: string;
    }> = [];

    for (let i = 0; i < headers.length; i++) {
      const start = headers[i].position;
      const end = headers[i + 1]?.position ?? text.length;

      const content = text
        .slice(start, end)
        .replace(regExp, "")
        .replace(/^[.\s]+/, "")
        .trimEnd();
      const embeddingText = text.slice(start, end).replace(/^[.\s]+/, "").trimEnd();

      result.push({
        number: headers[i].number,
        content,
        embeddingContent: embeddingText,
        start,
        end,
        title: headers[i].title,
      });
    }

    return result;
  }

  private chunkParagraphsInArticle(articleChunk: ArticleChunk){

    const ParagraphChunks: ArticleParagraphChunk[] = [];


    const paragraphs = articleChunk.embeddingText
      .replace(/\n{3,}/g, '\n\n')
      .split(articleParagraphRegEx)
      .map(p => p.trim())
      .filter(Boolean);
      paragraphs.shift()
    console.log(paragraphs)
    if(paragraphs.length > 0){
      paragraphs.forEach((paragraph, i) => {
        const articleParagraphChunk: ArticleParagraphChunk = {
          articleNumber: articleChunk.articleNumber,
          paragraphOrderIndex: i,
          path: `${articleChunk.path} Абзац ${i + 1}`,
          text: paragraph,
          textLength: paragraph.length,
          embeddingText: paragraph,
          type: "ARTICLE_PARAGRAPH"
        }
        ParagraphChunks.push(articleParagraphChunk);
      })
    }
    for(let i=0; i <= 50 ; i++)  {
      console.log(ParagraphChunks[i])
    }
  }
}