//TODO: write logic for points and structure them
/*TESTED AND VERIFY DOCUMENTS(name - regEx):
 КОНСТИТУЦІЯ УКРАЇНИ - 254к/96-ВР
 */
import { Injectable } from "@nestjs/common";
import crypto from "crypto";
import romans from "romans";
import {
  ArticleChunk,
  ChapterChunk,
  ChunkResult,
  Header,
  ParagraphChunk,
  SectionChunk,
} from "./types/types";

import {
  articleRegEx,
  chapterRegEx,
  paragraphRegEx,
  sectionRegEx,
} from "./regEx/regExConstants";

@Injectable()
export class ChunkingService {
  chunk(text: string): ChunkResult {
    // D - Document(Документ); S - Section(Розділ); C - Chapter(Глава); A - Article(Стаття); P - Paragraph(Пункт)
    //if document hierarchy: D > S > C > A > P
    const sectionHeaders: Header[] = this.collectHeaders(text, sectionRegEx);
    if (sectionHeaders.length > 0) {
      return this.chunkDocumentWithSections(text, sectionHeaders);
    }
    //if document hierarchy: D > C > A > P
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
    const paragraphs: ParagraphChunk[] = [];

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
      if(chapterHeaders.length > 0) {
        const nestedResult = this.chunkDocumentWithChapters(rawSection.content, chapterHeaders, sectionChunk.path)
        if(nestedResult.chapters !== undefined) {
          sectionChunk.chapters?.push(...nestedResult.chapters);
          chapters.push(...nestedResult.chapters)
          articles.push(...nestedResult.articles);
          paragraphs.push(...nestedResult.paragraphs);
        }
      }

      const nestedResult = this.chunkArticlesBlock(
        rawSection.content,
        sectionChunk.path
      );

      sectionChunk.articles.push(...nestedResult.articles);
      sections.push(sectionChunk);
      articles.push(...nestedResult.articles);
      paragraphs.push(...nestedResult.paragraphs);
    });

    return {
      sections,
      articles,
      paragraphs,
      chapters
    };
  }

  private chunkDocumentWithChapters(text: string, chapterHeaders: Header[], parentPath: string = ""): ChunkResult {
    const rawChapter = this.splitByHeaders(text, chapterHeaders, chapterRegEx);
    const chapters: ChapterChunk[] = []
    const articles: ArticleChunk[] = [];
    const paragraphs: ParagraphChunk[] = [];

    rawChapter.forEach((rawChapter, chapterOrderIndex) => {
      const chapterNumber = rawChapter.number;
      let chapterInRomanNumerals;
        try {
          chapterInRomanNumerals = romans.deromanize(rawChapter.number)
        }
        catch (error) {
          chapterInRomanNumerals = null
        }
      const chapterChunk: ChapterChunk = {
          chapterNumber,
          chapterInRomanNumerals,
          type: 'CHAPTER',
          path: `${parentPath} > Глава ${chapterNumber}`,
          chapterText: rawChapter.content,
          chapterOrderIndex
      }
      chapters.push(chapterChunk)
      const nestedResult = this.chunkArticlesBlock(rawChapter.content, chapterChunk.path);

      articles.push(...nestedResult.articles);
      paragraphs.push(...nestedResult.paragraphs);
    })

    return {
      chapters, articles, paragraphs
    }
  }

  private chunkArticlesBlock(text: string, parentPath = ""): ChunkResult {
    const articleHeaders = this.collectHeaders(text, articleRegEx);
    const rawArticles = this.splitByHeaders(text, articleHeaders, articleRegEx);

    const articles: ArticleChunk[] = [];
    const paragraphs: ParagraphChunk[] = [];

    rawArticles.forEach((rawArticle, articleOrderIndex) => {
      const articleNumber = rawArticle.number;
      const articlePath = parentPath ? `${parentPath} > Стаття ${articleNumber}` : `Стаття ${articleNumber}`;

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
      };

      const paragraphHeaders = this.collectHeaders(rawArticle.content, paragraphRegEx);
      const rawParagraphs = this.splitByHeaders(
        rawArticle.content,
        paragraphHeaders,
        paragraphRegEx
      );

      const nestedParagraphs: ParagraphChunk[] = rawParagraphs.map(
        (rawParagraph, paragraphOrderIndex) => ({
          articleNumber,
          paragraphNumber: rawParagraph.number,
          text: rawParagraph.content,
          path: `${articlePath} > Параграф ${rawParagraph.number}`,
          type: "PARAGRAPH",
        textLength: rawParagraph.content.length,
        paragraphOrderIndex,
        startOffset: rawParagraph.start,
        endOffset: rawParagraph.end,
    })
    );

      articleChunk.subchunks = nestedParagraphs;

      articles.push(articleChunk);
      paragraphs.push(...nestedParagraphs);
    });

    return {
      articles,
      paragraphs,
    };
  }

  private collectHeaders(text: string, regExp: RegExp): Header[] {
    const headers: Header[] = [];

    for (const match of text.matchAll(regExp)) {
      headers.push({
        number: match[1].trim(),
        position: match.index!,
      });
    }

    return headers;
  }

  private splitByHeaders(text: string, headers: Header[], regExp: RegExp): Array<{ number: string; content: string; start: number; end: number }> {
    const result: Array<{ number: string; content: string; start: number; end: number }> = [];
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
      });
    }

    return result;
  }
}