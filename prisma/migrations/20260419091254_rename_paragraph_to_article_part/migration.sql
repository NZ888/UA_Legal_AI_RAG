/*
  Warnings:

  - The values [PARAGRAPH] on the enum `ChunkType` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "ChunkType_new" AS ENUM ('SECTION', 'CHAPTER', 'ARTICLE', 'ARTICLE_PART', 'POINT');
ALTER TABLE "Chunk" ALTER COLUMN "type" TYPE "ChunkType_new" USING ("type"::text::"ChunkType_new");
ALTER TYPE "ChunkType" RENAME TO "ChunkType_old";
ALTER TYPE "ChunkType_new" RENAME TO "ChunkType";
DROP TYPE "public"."ChunkType_old";
COMMIT;
