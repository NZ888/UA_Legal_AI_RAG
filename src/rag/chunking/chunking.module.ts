import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { ChunkingService } from './chunking.service';
import { ChunksPersistenceService } from './services/chunks-persistence.service';

@Module({
  imports: [PrismaModule],
  exports:[ChunkingService, ChunksPersistenceService],
  providers: [ChunkingService, ChunksPersistenceService]
})

export class ChunkingModule {}