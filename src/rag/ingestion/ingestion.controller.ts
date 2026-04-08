import { Controller, Delete, Param, Post, Query } from "@nestjs/common";
import { IngestionService } from './ingestion.service';

@Controller("ingestion")
export class IngestionController {
  constructor(private readonly ingestion: IngestionService) {
  }

  @Post('debug')
  async debug(@Query('regNumber') regNumber: string) {
    return this.ingestion.debugRegNumber(regNumber);
  }

  @Post()
  async create(@Query("regNumber") regNumber: string){
    const document = await this.ingestion.ingestLawByRegNumber(regNumber);
    console.log(document)
  }

  @Delete('delete')
  async delete(@Query('regNumber') regNumber: string) {
    return this.ingestion.deleteIngestedLawByRegNumber(regNumber);
  }
}