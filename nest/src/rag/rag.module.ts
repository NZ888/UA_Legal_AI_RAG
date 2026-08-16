import { Module } from '@nestjs/common';
import { RagService } from './rag.service';
import { RagController } from './rag.controller';
import { IngestionController } from "./ingestion/ingestion.controller";
import { PrismaModule } from "../prisma/prisma.module";
import { IngestionModule } from "./ingestion/ingestion.module";
import { ChunkingModule } from "./chunking/chunking.module";
import {RetrievalModule} from "./retrieval/retrival.module";

@Module({
  controllers: [RagController, IngestionController],
  providers: [RagService],
  imports: [PrismaModule, IngestionModule, ChunkingModule, RetrievalModule],
})
export class RagModule {}
