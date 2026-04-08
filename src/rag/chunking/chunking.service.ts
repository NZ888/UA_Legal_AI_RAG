import { Injectable } from "@nestjs/common";
import {
  ArticleChunk,
  ChunkResult,
  Header,
  ParagraphChunk,
  SectionChunk,
} from "./types/types";
import {
  articleRegEx,
  paragraphRegEx,
  sectionRegEx,
} from "./regEx/regExConstants";
import crypto from "crypto"
import romans from 'romans'

@Injectable()
export class ChunkingService{
  chunk(text: string): ChunkResult {
    const sections: Header[] = []
    for(const sectionMatch of text.matchAll(sectionRegEx)){
      sections.push({
        number: sectionMatch[1].trim(),
        position: sectionMatch.index!,
      })
    }
    const sectionChunks: SectionChunk[] = []
    let sectionOrderIndex = 0
    if(sections.length > 0){
      for(let i = 0; i < sections.length; i++){
        const start: number = sections[i].position
        const end:number = sections[i + 1].position ?? text.length
        const sectionChunkContent:string = text.slice(start, end).replace(sectionRegEx, "").replace(/^[.\s]+/, "").trimEnd()

        const sectionInRomanNumerals: string = sections[i].number
        const sectionNumber: number = romans.deromanize(sectionInRomanNumerals)


      }
    }












    const articles: Header[] = [];

    for (const match of text.matchAll(articleRegEx)) {
      articles.push({
        number: match[1].trim(),
        position: match.index!,
      });
    }

    const articleChunks: ArticleChunk[] = [];
    const paragraphChunks: ParagraphChunk[] = [];

    let orderIndex = 0;

    if (articles.length > 0) {
      for (let i = 0; i < articles.length; i++) {
        const start = articles[i].position;
        const end = articles[i + 1]?.position ?? text.length;

        const chunkContent = text
          .slice(start, end)
          .replace(articleRegEx, "")
          .replace(/^[.\s]+/, "")
          .trimEnd();

        const articleNumber = articles[i].number;

        const chunkPayload: ArticleChunk = {
          articleNumber,
          text: chunkContent,
          path: `Стаття ${articleNumber}`,
          type: "ARTICLE",
          contentHash: crypto
            .createHash("sha256")
            .update(chunkContent, "utf-8")
            .digest("hex"),
          textLength: chunkContent.length,
          orderIndex: orderIndex++,
        };

        articleChunks.push(chunkPayload);
      }
    }

    articleChunks.forEach((chunk) => {
      const articleChunk: ArticleChunk = chunk;
      const paragraphs: Header[] = [];
      let paragraphOrderIndex = 0;

      for (const match of articleChunk.text.matchAll(paragraphRegEx)) {
        paragraphs.push({
          number: match[1].trim(),
          position: match.index!,
        });
      }

      if (paragraphs.length > 0) {
        const nestedParagraphChunks: ParagraphChunk[] = [];

        for (let i = 0; i < paragraphs.length; i++) {
          const start = paragraphs[i].position;
          const end = paragraphs[i + 1]?.position ?? articleChunk.text.length;

          const paragraphContent = articleChunk.text
            .slice(start, end)
            .replace(paragraphRegEx, "")
            .replace(/^[.\s]+/, "")
            .trimEnd();

          const paragraphNumber = paragraphs[i].number;

          const paragraphChunkPayload: ParagraphChunk = {
            articleNumber: articleChunk.articleNumber,
            paragraphNumber,
            text: paragraphContent,
            path:` ${articleChunk.path} > Параграф ${paragraphNumber}`,
            type: "PARAGRAPH",
            textLength: paragraphContent.length,
            paragraphOrderIndex: paragraphOrderIndex++,
            startOffset: start,
            endOffset: end,
        };

          nestedParagraphChunks.push(paragraphChunkPayload);
          paragraphChunks.push(paragraphChunkPayload);
        }

        articleChunk.subchunks = nestedParagraphChunks;
      }
    });

    return {
      articles: articleChunks,
      paragraphs: paragraphChunks,
    };
  }
}