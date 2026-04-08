-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('active', 'expired', 'repealed', 'draft', 'unknown');

-- CreateTable
CREATE TABLE "DocumentVersion" (
    "id" BIGSERIAL NOT NULL,
    "documentId" BIGINT NOT NULL,
    "versionNumber" INTEGER NOT NULL,
    "isCurrent" BOOLEAN NOT NULL DEFAULT false,
    "sourceUrl" TEXT NOT NULL,
    "sourceVersionLabel" TEXT,
    "documentHash" TEXT NOT NULL,
    "normalizedText" TEXT NOT NULL,
    "status" "DocumentStatus" NOT NULL DEFAULT 'unknown',
    "publishedAt" TIMESTAMP(3),
    "effectiveFrom" TIMESTAMP(3),
    "effectiveTo" TIMESTAMP(3),
    "parserVersion" TEXT,
    "normalizationVersion" TEXT,
    "ingestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DocumentVersion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "DocumentVersion_documentId_isCurrent_idx" ON "DocumentVersion"("documentId", "isCurrent");

-- CreateIndex
CREATE INDEX "DocumentVersion_documentId_documentHash_idx" ON "DocumentVersion"("documentId", "documentHash");

-- CreateIndex
CREATE UNIQUE INDEX "DocumentVersion_documentId_versionNumber_key" ON "DocumentVersion"("documentId", "versionNumber");

-- AddForeignKey
ALTER TABLE "DocumentVersion" ADD CONSTRAINT "DocumentVersion_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;
