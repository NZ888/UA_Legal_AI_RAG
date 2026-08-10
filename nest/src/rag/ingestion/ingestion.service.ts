import { Injectable } from '@nestjs/common';
import { LawSourceService } from './services/law-source.service';
import { ParseLawDocument, RawLawObj, TDocumentType } from "./types/law.types";
import { LawNormalizationService } from './services/law-normalization.service';
import { PrismaService } from '../../prisma/prisma.service';
import { LawGetMetadataService } from './services/law-getMetadata.service';
import { LawPersistenceService } from "./services/law-persistence.service";
import {createHash} from "crypto"
@Injectable()
export class IngestionService {
  constructor(
    private readonly lawSourceService: LawSourceService,
    private readonly lawNormalizationService: LawNormalizationService,
    private readonly prisma: PrismaService,
    private readonly lawMetadataService: LawGetMetadataService,
    private readonly lawPersistenceService: LawPersistenceService
  ){}

  async ingestLawByRegNumber(regNumber: string){
      const rawLaw: RawLawObj  = await this.lawSourceService.parseLawText(regNumber);
      const normalizedText:string = this.lawNormalizationService.normalizeRawText(rawLaw.lawRawText)
      const documentHash = createHash('sha256').update(normalizedText, "utf-8").digest('hex');
      const documentMetadata = await this.lawMetadataService.createDocumentJsonMetadata(rawLaw.regNumber)
      if (documentMetadata.historyEvents){
        const document = await this.lawPersistenceService.saveParsedData(documentMetadata, normalizedText, rawLaw, documentHash)
        return document
      }
}
  async deleteIngestedLawByRegNumber(regNumber: string) {
    console.log('DELETE regNumber RAW:', JSON.stringify(regNumber));

    const found = await this.prisma.document.findUnique({
      where: { regNumber },
      select: {
        id: true,
        regNumber: true,
        title: true,
      },
    });

    console.log('FOUND DOCUMENT:', found);

    if (!found) {
      return {
        message: 'Document not found',
        regNumber,
      };
    }

    await this.prisma.document.delete({
      where: { regNumber },
    });

    return {
      message: 'Document deleted successfully',
      regNumber,
    };
  }
  async debugRegNumber(regNumber: string) {
    const all = await this.prisma.document.count();
    const match = await this.prisma.document.findMany({
      where: {
        regNumber: {
          contains: '254',
        },
      },
      select: {
        regNumber: true,
      },
    });

    return {
      totalDocuments: all,
      match,
    };
  }
}

