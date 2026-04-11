import {ChunkType} from "../../../../generated/prisma/enums"

export interface Header{
  number: string,
  position: number
}

export interface SectionChunk{
  sectionNumber: number,
  sectionInRomanNumerals: string,
  title?: string,
  chapters?: ChapterChunk[]
  articles?: ArticleChunk[]
  path?:string,
  type: ChunkType,
  sectionText: string,
  sectionOrderIndex?: number
}

export interface ChapterChunk{
  chapterNumber: string,
  chapterInRomanNumerals: string,
  title?: string,
  articles?: ArticleChunk[]
  path?:string,
  type: ChunkType,
  chapterText: string,
  chapterOrderIndex?: number
}

export interface ArticleChunk {
  articleNumber: string,
  text: string,
  path?:string,
  subchunks?: ParagraphChunk[]
  type: ChunkType,
  contentHash: string,
  textLength: number,
  orderIndex: number,
}
export interface ParagraphChunk {
  articleNumber: string,
  paragraphOrderIndex: number
  paragraphNumber: string,
  path?:string,
  text: string,
  type: ChunkType,
  textLength: number
  startOffset: number,
  endOffset: number,
}

export interface ChunkResult{
  chapters?: ChapterChunk[]
  sections?: SectionChunk[],
  articles: ArticleChunk[],
  paragraphs: ParagraphChunk[]
}

export interface PreparedChunk{
  content: string,
  contentHash: string,
  textLength?: number,
  articleNumber?: string | null,
  paragraphNumber?: string | null,
  pointNumber?: string | null,
  orderIndex: number,
  type: ChunkType,
  parentTempKey?: string | null,
  tempKey: string,
  path?: string | null,

}