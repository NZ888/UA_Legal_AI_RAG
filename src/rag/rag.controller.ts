import { Controller, Post, Query } from "@nestjs/common";
import { RagService } from './rag.service';
import { IngestionService } from "./ingestion/ingestion.service";
import { ChunkingService } from "./chunking/chunking.service";
import { ChunkResult } from "./chunking/types/types";

@Controller('rag')
export class RagController {
  constructor(private readonly ragService: RagService, private ingestion: IngestionService, private chunking: ChunkingService) {}

  @Post("upload")
  async uploadDocumentByRegNumber(@Query('regNumber') regNumber: string) {
    const document = await this.ingestion.ingestLawByRegNumber(regNumber);
    if(document) {
      const text = document.document.normalizedText;
      const title = document.document.title
      const chunks: ChunkResult = this.chunking.chunk(text, title);

      const articles = chunks.articles
      const paragraphs = chunks.articleParagraphs

      if ( paragraphs !== undefined && paragraphs?.length > 1) {console.log(1)}
      paragraphs?.forEach((paragraph) => {
        if(paragraph.textLength > 500){
          console.log(paragraph.articleNumber)
          console.log(paragraph.sentencesChunks);
        }
      })
    }
  }
}
