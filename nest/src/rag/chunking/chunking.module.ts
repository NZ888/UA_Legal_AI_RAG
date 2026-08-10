import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { ChunkingService } from './chunking.service';
import { ChunksPersistenceService } from './services/chunks-persistence.service';
import { ChunksEmbeddingService } from './services/chunks-embedding.service';

@Module({
  imports: [PrismaModule],
  exports:[ChunkingService, ChunksPersistenceService, ChunksEmbeddingService],
  providers: [ChunkingService, ChunksPersistenceService, ChunksEmbeddingService]
})

export class ChunkingModule {}