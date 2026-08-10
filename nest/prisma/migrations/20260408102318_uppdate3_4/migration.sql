-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "ChunkType" ADD VALUE 'SECTION';
ALTER TYPE "ChunkType" ADD VALUE 'CHAPTER';

-- AlterTable
ALTER TABLE "Chunk" ALTER COLUMN "articleNumber" SET DATA TYPE TEXT,
ALTER COLUMN "paragraphNumber" SET DATA TYPE TEXT,
ALTER COLUMN "pointNumber" SET DATA TYPE TEXT;
