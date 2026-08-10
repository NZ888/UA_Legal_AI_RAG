/*
  Warnings:

  - A unique constraint covering the columns `[sourceDokid]` on the table `Document` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "minOrgId" INTEGER,
ADD COLUMN     "officialStatusId" INTEGER,
ADD COLUMN     "sourceDokid" INTEGER,
ADD COLUMN     "sourceOrgId" INTEGER,
ADD COLUMN     "status" "DocumentStatus" NOT NULL DEFAULT 'unknown';

-- AlterTable
ALTER TABLE "DocumentVersion" ADD COLUMN     "officialStatusId" INTEGER;

-- CreateTable
CREATE TABLE "RefDocumentType" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "RefDocumentType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentTypeLink" (
    "documentId" BIGINT NOT NULL,
    "typeId" INTEGER NOT NULL,

    CONSTRAINT "DocumentTypeLink_pkey" PRIMARY KEY ("documentId","typeId")
);

-- CreateTable
CREATE TABLE "RefPublisher" (
    "id" INTEGER NOT NULL,
    "shortName" TEXT,
    "fullName" TEXT,
    "formedAt" TIMESTAMP(3),
    "liquidatedAt" TIMESTAMP(3),
    "relatedRegNumber" TEXT,
    "website" TEXT,
    "rawData" JSONB,

    CONSTRAINT "RefPublisher_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefStatus" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "RefStatus_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefRelationType" (
    "id" INTEGER NOT NULL,
    "nameDirect" TEXT NOT NULL,
    "nameReverse" TEXT NOT NULL,

    CONSTRAINT "RefRelationType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefEventType" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "relationTypeId" INTEGER,
    "directStatusId" INTEGER,
    "reverseStatusId" INTEGER,

    CONSTRAINT "RefEventType_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentEvent" (
    "id" BIGSERIAL NOT NULL,
    "documentId" BIGINT NOT NULL,
    "eventTypeId" INTEGER NOT NULL,
    "eventDate" TIMESTAMP(3) NOT NULL,
    "basisRegNumbers" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DocumentEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentRelation" (
    "id" BIGSERIAL NOT NULL,
    "fromDocumentId" BIGINT NOT NULL,
    "toDocumentId" BIGINT NOT NULL,
    "relationTypeId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DocumentRelation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefDocumentTopic" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "RefDocumentTopic_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DocumentTopicLink" (
    "documentId" BIGINT NOT NULL,
    "topicId" INTEGER NOT NULL,

    CONSTRAINT "DocumentTopicLink_pkey" PRIMARY KEY ("documentId","topicId")
);

-- CreateIndex
CREATE INDEX "DocumentTypeLink_typeId_idx" ON "DocumentTypeLink"("typeId");

-- CreateIndex
CREATE INDEX "DocumentEvent_documentId_eventDate_idx" ON "DocumentEvent"("documentId", "eventDate");

-- CreateIndex
CREATE INDEX "DocumentEvent_eventTypeId_idx" ON "DocumentEvent"("eventTypeId");

-- CreateIndex
CREATE INDEX "DocumentRelation_fromDocumentId_idx" ON "DocumentRelation"("fromDocumentId");

-- CreateIndex
CREATE INDEX "DocumentRelation_toDocumentId_idx" ON "DocumentRelation"("toDocumentId");

-- CreateIndex
CREATE INDEX "DocumentRelation_relationTypeId_idx" ON "DocumentRelation"("relationTypeId");

-- CreateIndex
CREATE INDEX "DocumentTopicLink_topicId_idx" ON "DocumentTopicLink"("topicId");

-- CreateIndex
CREATE UNIQUE INDEX "Document_sourceDokid_key" ON "Document"("sourceDokid");

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_officialStatusId_fkey" FOREIGN KEY ("officialStatusId") REFERENCES "RefStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_sourceOrgId_fkey" FOREIGN KEY ("sourceOrgId") REFERENCES "RefPublisher"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_minOrgId_fkey" FOREIGN KEY ("minOrgId") REFERENCES "RefPublisher"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentVersion" ADD CONSTRAINT "DocumentVersion_officialStatusId_fkey" FOREIGN KEY ("officialStatusId") REFERENCES "RefStatus"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentTypeLink" ADD CONSTRAINT "DocumentTypeLink_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentTypeLink" ADD CONSTRAINT "DocumentTypeLink_typeId_fkey" FOREIGN KEY ("typeId") REFERENCES "RefDocumentType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefEventType" ADD CONSTRAINT "RefEventType_relationTypeId_fkey" FOREIGN KEY ("relationTypeId") REFERENCES "RefRelationType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefEventType" ADD CONSTRAINT "RefEventType_directStatusId_fkey" FOREIGN KEY ("directStatusId") REFERENCES "RefStatus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefEventType" ADD CONSTRAINT "RefEventType_reverseStatusId_fkey" FOREIGN KEY ("reverseStatusId") REFERENCES "RefStatus"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentEvent" ADD CONSTRAINT "DocumentEvent_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentEvent" ADD CONSTRAINT "DocumentEvent_eventTypeId_fkey" FOREIGN KEY ("eventTypeId") REFERENCES "RefEventType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentRelation" ADD CONSTRAINT "DocumentRelation_fromDocumentId_fkey" FOREIGN KEY ("fromDocumentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentRelation" ADD CONSTRAINT "DocumentRelation_toDocumentId_fkey" FOREIGN KEY ("toDocumentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentRelation" ADD CONSTRAINT "DocumentRelation_relationTypeId_fkey" FOREIGN KEY ("relationTypeId") REFERENCES "RefRelationType"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentTopicLink" ADD CONSTRAINT "DocumentTopicLink_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DocumentTopicLink" ADD CONSTRAINT "DocumentTopicLink_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "RefDocumentTopic"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
