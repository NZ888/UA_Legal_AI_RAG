import { ChunkType } from "../../../../generated/prisma/enums";

export interface Header {
  number: string;
  position: number;
  title?: string;
}

export interface SectionChunk {
  sectionNumber: number;
  sectionInRomanNumerals: string;
  title?: string;
  chapters?: ChapterChunk[];
  articles: ArticleChunk[];
  path?: string;
  type: ChunkType;
  sectionText: string;
  sectionOrderIndex?: number;
}

export interface ChapterChunk {
  chapterNumber: string;
  chapterInRomanNumerals: string;
  title?: string;
  articles?: ArticleChunk[];
  path?: string;
  type: ChunkType;
  chapterText: string;
  chapterOrderIndex?: number;
}

export interface ArticleChunk {
  articleNumber: string;
  text: string;
  embeddingText: string;
  path?: string;
  subchunks?: (ArticlePartChunk | ArticleParagraphChunk)[];
  points?: PointChunk[];
  type: ChunkType;
  contentHash: string;
  textLength: number;
  orderIndex: number;

  embedding?: number[];
  tokensCount?: number
}

export interface ArticlePartChunk {
  articleNumber: string;
  articlePartOrderIndex: number;
  articlePartNumber: string;
  path?: string;
  text: string;
  type: ChunkType;
  textLength: number;
  startOffset: number;
  endOffset: number;
  points?: PointChunk[];
  embeddingText: string;

  embedding?: number[];
  tokensCount?: number
}

export interface PointChunk {
  articleNumber: string;
  pointOrderIndex: number;
  pointNumber: string;
  path?: string;
  text: string;
  type: ChunkType;
  textLength: number;
  startOffset: number;
  endOffset: number;
  embeddingText: string;

  embedding?: number[];
  tokensCount?: number
}

export interface ArticleParagraphChunk {
  articleNumber: string;
  paragraphOrderIndex: number;
  path?: string;
  text: string;
  textLength: number
  embeddingText: string;
  type: ChunkType;
  sentencesChunks?: ArticleSentenceChunk[]
  embedding?: number[];
  tokensCount?: number
}

export interface ArticleSentenceChunk{
  articleNumber: string;
  sentenceOrderIndex: number;
  path?: string;
  text: string;
  textLength: number
  embeddingText: string;
  type: ChunkType;
  // startOffset: number;
  // endOffset: number;
}

export interface ChunkResult {
  chapters?: ChapterChunk[];
  sections?: SectionChunk[];
  articles: ArticleChunk[];
  articleParts: ArticlePartChunk[];
  articleParagraphs?: ArticleParagraphChunk[]
}

export interface PreparedChunk {
  tempKey: string;
  parentTempKey?: string | null;

  content: string;
  embeddingContent: string
  contentHash: string;
  textLength: number;

  type: ChunkType;
  orderIndex: number;

  articleNumber?: string | null;
  articlePartNumber?: string | null;
  pointNumber?: string | null;

  path?: string | null;

  startOffset?: number | null;
  endOffset?: number | null;

  shouldEmbed: boolean;
  chunkerVersion: string
}

export interface EmbeddingServerResponse {
  embedding: number[];
  time: number;
  tokensCount: number;
}
export interface CreateEmbeddingsResult {
  embedding: number[];
  time: number;
  tokensCount: number;
}