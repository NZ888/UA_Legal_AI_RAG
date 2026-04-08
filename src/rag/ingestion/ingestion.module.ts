import { Module } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { LawSourceService } from './services/law-source.service';
import { LawNormalizationService } from './services/law-normalization.service';
import { LawGetMetadataService } from './services/law-getMetadata.service';
import { LawPersistenceService } from './services/law-persistence.service';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  providers: [IngestionService, IngestionService, LawSourceService, LawNormalizationService, LawGetMetadataService, LawPersistenceService],
  imports: [PrismaModule],
  exports: [IngestionService]
})

export class IngestionModule {}