import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { GetDocumentMetadataDto } from "../dto/get-document-metadata.dto";
import { RawLawObj } from '../types/law.types';
import {
  normalizationVersion,
  parserVersion,
} from "../../../common/constants/versioning";


@Injectable()
export class LawPersistenceService {
  constructor(private readonly prisma: PrismaService) {
  }
  async saveParsedData(metadata: GetDocumentMetadataDto, documentText: string, rawLawObj: RawLawObj, documentHash: string) {
    const parserV = parserVersion
    const normalizationV = normalizationVersion
      return this.prisma.$transaction(async (tx) => {
        const document = await tx.document.upsert({
          where: {regNumber: metadata.regNumber},
          update:{
            title: metadata.title,
            sourceUrl: rawLawObj.url,
            documentHash,
            normalizedText: documentText,
            officialStatusId: metadata.officialStatusId
          },
          create:{
            regNumber: metadata.regNumber,
            title: metadata.title,
            sourceUrl: rawLawObj.url,
            documentHash: documentHash,
            normalizedText: documentText,
            officialStatusId: metadata.officialStatusId,
            primaryTypeId: metadata.primaryTypeId,
            language: "uk",
            jurisdiction: "UA",
            // sourceOrgId: metadata.sourceOrgId,
            sourceDokid:metadata.sourceDocid,
            // minOrg: metadata.minOrgId
          }
        })
        await tx.documentTypeLink.deleteMany({
          where: {documentId: document.id}
        })
        if(metadata.typeIds.length > 0){
          await tx.documentTypeLink.createMany({
            data: metadata.typeIds.map((typeId)=>({
              documentId: document.id,
              typeId: typeId
            })),
            skipDuplicates: true
          })
        }
        await tx.documentTopicLink.deleteMany({
          where: {documentId: document.id}
        })
        if(metadata.typeIds.length > 0){
          await tx.documentTopicLink.createMany({
            data: metadata.topicIds.map((topicId)=>({
              documentId: document.id,
              topicId: topicId
            })),
            skipDuplicates: true
          })
        }
        await tx.documentEvent.deleteMany({
          where: {documentId: document.id}
        })
        if(metadata.historyEvents.length > 0){
          await tx.documentEvent.createMany({
            data: metadata.historyEvents.map((event) => ({
              documentId: document.id,
              eventTypeId: event.eventTypeId,
              eventDate: event.eventDate,
              basisRegNumbers: event.basisRegNumbers
            })),
            skipDuplicates: true
          })
        }
        const currentVersion = await tx.documentVersion.findFirst({
          where: {
            documentId: document.id,
            isCurrent: true
          },
          orderBy:{
            versionNumber: "desc"
          }
        })

        if(currentVersion && currentVersion.documentHash === documentHash){
          return{
            document,
            version: currentVersion,
            versionCreated:false
          }
        }

        await tx.documentVersion.updateMany({
          where: {
            documentId: document.id,
            isCurrent: true
          },
          data:{
            isCurrent:false
          }
        })

        const latestVersion = await tx.documentVersion.aggregate({
          where: {documentId: document.id},
          _max: {versionNumber: true}
        })

        const nextVersionNumber = (latestVersion._max.versionNumber ?? 0) + 1;

        const version = await tx.documentVersion.create({
          data:{
            documentId: document.id,
            versionNumber: nextVersionNumber,
            isCurrent: true,
            sourceUrl: rawLawObj.url,
            sourceVersionLabel: null,
            documentHash,
            normalizedText: documentText,
            officialStatusId: metadata.officialStatusId,
            parserVersion: parserV,
            normalizationVersion: normalizationV
          }
        })
        return {
          document,
          version,
          versionCreated:true
        }
      });
  }
}