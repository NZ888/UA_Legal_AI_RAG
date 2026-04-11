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
      chunks.articles.forEach((item) => {
        if (item.textLength > 500){
          console.log(item);
        }
      })
      console.log(chunks.sections)
      // chunks.forEach((chunk)=>{
      //   if(chunk.paragraphNumber !== null || chunk.type === "PARAGRAPH"){
      //     console.log(chunk);
      //   }
      // })
      
      // console.log(chunks)
    }

  }

}
