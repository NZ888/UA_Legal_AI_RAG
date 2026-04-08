import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { ChunkingService } from './chunking.service';

@Module({
  imports: [PrismaModule],
  exports:[ChunkingService],
  providers: [ChunkingService]
})

export class ChunkingModule {}