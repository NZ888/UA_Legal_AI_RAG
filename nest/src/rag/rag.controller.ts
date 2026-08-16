import {Body, Controller, Post, Query} from "@nestjs/common";
import { RagService } from './rag.service';
import { IngestionService } from "./ingestion/ingestion.service";
import { ChunkingService } from "./chunking/chunking.service";
import { ChunkResult } from "./chunking/types/types";
import { ChunksPersistenceService } from './chunking/services/chunks-persistence.service';
import { ChunksEmbeddingService } from "./chunking/services/chunks-embedding.service";
import type {IAskRagBody} from "./types/rag.types";
import {RetrievalService} from "./retrieval/retrival.service";

@Controller('rag')
export class RagController {
  constructor(
    private readonly ragService: RagService,
    private ingestion: IngestionService,
    private chunking: ChunkingService,
    private chunkPersister: ChunksPersistenceService,
    private chunkEmbedder: ChunksEmbeddingService,
    private retrievalService: RetrievalService,
  ) {}

  @Post("upload")
  async uploadDocumentByRegNumber(@Query('regNumber') regNumber: string) {
    const document = await this.ingestion.ingestLawByRegNumber(regNumber);
    if(document) {
      const text = document.document.normalizedText;
      const title = document.document.title
      const documentId = document.document.id
      const versionId = document.version.id

      const chunks: ChunkResult = this.chunking.chunk(text, title);

      const embedChunks: ChunkResult = await this.chunkEmbedder.embedChunks(chunks);

      const persistedChunks = await this.chunkPersister.persistChunks(embedChunks, documentId, versionId);
    }
  }

  @Post("ask")
  async askRAG(@Body() body: IAskRagBody) {


  }
}
