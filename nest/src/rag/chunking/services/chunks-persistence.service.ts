import { Injectable } from '@nestjs/common';
import crypto from 'crypto';

import { PrismaService } from '../../../prisma/prisma.service';
import { chunkerVersion } from '../../../common/constants/versioning';

import {
  ArticleParagraphChunk,
  ArticlePartChunk,
  ChunkResult,
} from '../types/types';

@Injectable()
export class ChunksPersistenceService {
  constructor(private readonly prisma: PrismaService) {}

  async persistChunks(
    chunkResult: ChunkResult,
    documentId: bigint,
    versionId: bigint,
  ) {
    return this.prisma.$transaction(async (tx) => {
      for (const article of chunkResult.articles) {
        const savedArticle = await tx.chunk.create({
          data: {
            documentId,
            versionId,
            chunkingVersion: chunkerVersion,

            content: article.embeddingText,
            publicContent: article.text,
            contentHash: article.contentHash,

            articleNumber: article.articleNumber,
            path: article.path,
            type: article.type,
            orderIndex: article.orderIndex,
            contentLength: article.textLength,

            parentChunkId: null,

            tokensCount: article.tokensCount,

          },
        });
        if(article.embedding){
          const embedding = `[${article.embedding.join(",")}]`;

          await tx.$executeRaw`
              UPDATE "Chunk"
              SET embedding = ${embedding}::vector
              WHERE id = ${savedArticle.id}
            `;
        }

        /**
         * ARTICLE children:
         * - ARTICLE_PART
         * - ARTICLE_PARAGRAPH
         */
        for (const subchunk of article.subchunks ?? []) {
          /**
           * ARTICLE_PART
           */
          if (this.isArticlePartChunk(subchunk)) {
            const savedArticlePart = await tx.chunk.create({
              data: {
                documentId,
                versionId,
                chunkingVersion: chunkerVersion,

                content: subchunk.embeddingText,
                publicContent: subchunk.text,
                contentHash: this.hash(subchunk.embeddingText),

                articleNumber: subchunk.articleNumber,
                articlePartNumber: subchunk.articlePartNumber,
                path: subchunk.path,
                type: subchunk.type,
                orderIndex: subchunk.articlePartOrderIndex,
                contentLength: subchunk.textLength,
                // startOffset: subchunk.startOffset,
                // endOffset: subchunk.endOffset,

                parentChunkId: savedArticle.id,
                tokensCount: subchunk.tokensCount,
              },
            });
            if(subchunk.embedding){
              const embedding = `[${subchunk.embedding.join(",")}]`;

              await tx.$executeRaw`
              UPDATE "Chunk"
              SET embedding = ${embedding}::vector
              WHERE id = ${savedArticlePart.id}
            `;
            }



            /**
             * POINT children inside ARTICLE_PART
             */
            for (const point of subchunk.points ?? []) {
              await tx.chunk.create({
                data: {
                  documentId,
                  versionId,
                  chunkingVersion: chunkerVersion,

                  content: point.embeddingText,
                  publicContent: point.text,
                  contentHash: this.hash(point.embeddingText),

                  articleNumber: point.articleNumber,
                  pointNumber: point.pointNumber,
                  path: point.path,
                  type: point.type,
                  orderIndex: point.pointOrderIndex,
                  contentLength: point.textLength,
                  // startOffset: point.startOffset,
                  // endOffset: point.endOffset,

                  parentChunkId: savedArticlePart.id,
                },
              });
            }

            continue;
          }

          /**
           * ARTICLE_PARAGRAPH
           */
          if (this.isArticleParagraphChunk(subchunk)) {
            const savedParagraph = await tx.chunk.create({
              data: {
                documentId,
                versionId,
                chunkingVersion: chunkerVersion,

                content: subchunk.embeddingText,
                publicContent: subchunk.text,
                contentHash: this.hash(subchunk.embeddingText),

                articleNumber: subchunk.articleNumber,
                path: subchunk.path,
                type: subchunk.type,
                orderIndex: subchunk.paragraphOrderIndex,
                contentLength: subchunk.textLength,

                parentChunkId: savedArticle.id,
              },
            });

            /**
             * ARTICLE_SENTENCE children inside ARTICLE_PARAGRAPH
             */
            for (const sentence of subchunk.sentencesChunks ?? []) {
              await tx.chunk.create({
                data: {
                  documentId,
                  versionId,
                  chunkingVersion: chunkerVersion,

                  content: sentence.embeddingText,
                  publicContent: sentence.text,
                  contentHash: this.hash(sentence.embeddingText),

                  articleNumber: sentence.articleNumber,
                  path: sentence.path,
                  type: sentence.type,
                  orderIndex: sentence.sentenceOrderIndex,
                  contentLength: sentence.textLength,

                  parentChunkId: savedParagraph.id,
                },
              });
            }

            continue;
          }
        }

        /**
         * POINT children directly inside ARTICLE
         */
        for (const point of article.points ?? []) {
          await tx.chunk.create({
            data: {
              documentId,
              versionId,
              chunkingVersion: chunkerVersion,

              content: point.embeddingText,
              publicContent: point.text,
              contentHash: this.hash(point.embeddingText),

              articleNumber: point.articleNumber,
              pointNumber: point.pointNumber,
              path: point.path,
              type: point.type,
              orderIndex: point.pointOrderIndex,
              contentLength: point.textLength,
              // startOffset: point.startOffset,
              // endOffset: point.endOffset,

              parentChunkId: savedArticle.id,
            },
          });
        }
      }

      return {
        success: true,
        articlesCount: chunkResult.articles.length,
        articlePartsCount: chunkResult.articleParts.length,
        articleParagraphsCount: chunkResult.articleParagraphs?.length ?? 0,
      };
    }, {timeout: 60_000, maxWait: 10_000});
  }

  private isArticlePartChunk(
    subchunk: ArticlePartChunk | ArticleParagraphChunk,
  ): subchunk is ArticlePartChunk {
    return subchunk.type === 'ARTICLE_PART';
  }

  private isArticleParagraphChunk(
    subchunk: ArticlePartChunk | ArticleParagraphChunk,
  ): subchunk is ArticleParagraphChunk {
    return subchunk.type === 'ARTICLE_PARAGRAPH';
  }

  private hash(text: string): string {
    return crypto
      .createHash('sha256')
      .update(text, 'utf-8')
      .digest('hex');
  }
}