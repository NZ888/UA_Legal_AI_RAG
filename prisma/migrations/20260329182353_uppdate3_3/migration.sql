-- CreateEnum
CREATE TYPE "ChunkType" AS ENUM ('ARTICLE', 'PARAGRAPH', 'POINT');

-- CreateTable
CREATE TABLE "Chunk" (
    "id" TEXT NOT NULL,
    "documentId" BIGINT NOT NULL,
    "versionId" BIGINT,
    "content" TEXT NOT NULL,
    "contentHash" TEXT NOT NULL,
    "articleNumber" INTEGER,
    "paragraphNumber" INTEGER,
    "pointNumber" INTEGER,
    "embedding" vector(1536) NOT NULL,
    "orderIndex" INTEGER NOT NULL,
    "type" "ChunkType" NOT NULL,
    "parentChunkId" TEXT,
    "path" TEXT,
    "tokensCount" INTEGER NOT NULL,
    "chunkingVersion" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Chunk_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Chunk_documentId_idx" ON "Chunk"("documentId");

-- CreateIndex
CREATE INDEX "Chunk_versionId_idx" ON "Chunk"("versionId");

-- CreateIndex
CREATE INDEX "Chunk_type_idx" ON "Chunk"("type");

-- CreateIndex
CREATE INDEX "Chunk_documentId_orderIndex_idx" ON "Chunk"("documentId", "orderIndex");

-- AddForeignKey
ALTER TABLE "Chunk" ADD CONSTRAINT "Chunk_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chunk" ADD CONSTRAINT "Chunk_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "DocumentVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chunk" ADD CONSTRAINT "Chunk_parentChunkId_fkey" FOREIGN KEY ("parentChunkId") REFERENCES "Chunk"("id") ON DELETE SET NULL ON UPDATE CASCADE;
