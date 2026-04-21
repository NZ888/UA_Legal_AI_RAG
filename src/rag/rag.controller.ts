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
      const chunks: ChunkResult = this.chunking.chunk(text);
      // chunks.articleParts.forEach((chunk)=>{
      //   if(chunk.points){
      //     console.log(chunk.points)
      //   }
      // })
      chunks.articles.forEach((article) => {
        console.log("ARTICLE:", article.articleNumber);
        console.log("article level points:", article.points);

        article.subchunks?.forEach((part) => {
          console.log("part:", part.articlePartNumber, "nested points:", part.points);
        });
      });
    }
  }
}
