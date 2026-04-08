/*
  Warnings:

  - You are about to drop the column `effectiveFrom` on the `Document` table. All the data in the column will be lost.
  - You are about to drop the column `effectiveTo` on the `Document` table. All the data in the column will be lost.
  - You are about to drop the column `publishedAt` on the `Document` table. All the data in the column will be lost.
  - You are about to drop the `ChatSession` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Chunk` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Message` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MessageCitation` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Test` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[regNumber]` on the table `Document` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `documentHash` to the `Document` table without a default value. This is not possible if the table is not empty.
  - Added the required column `regNumber` to the `Document` table without a default value. This is not possible if the table is not empty.
  - Made the column `title` on table `Document` required. This step will fail if there are existing NULL values in that column.
  - Changed the type of `docType` on the `Document` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `jurisdiction` on the `Document` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Made the column `sourceUrl` on table `Document` required. This step will fail if there are existing NULL values in that column.
  - Changed the type of `language` on the `Document` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "DocType" AS ENUM ('constitution', 'code', 'law', 'court_decision', 'regulation', 'treaty', 'legal_article');

-- CreateEnum
CREATE TYPE "Jurisdiction" AS ENUM ('UA', 'PL', 'EU');

-- CreateEnum
CREATE TYPE "Language" AS ENUM ('uk', 'pl', 'en');

-- DropForeignKey
ALTER TABLE "ChatSession" DROP CONSTRAINT "ChatSession_userId_fkey";

-- DropForeignKey
ALTER TABLE "Chunk" DROP CONSTRAINT "Chunk_documentId_fkey";

-- DropForeignKey
ALTER TABLE "Message" DROP CONSTRAINT "Message_chatSessionId_fkey";

-- DropForeignKey
ALTER TABLE "MessageCitation" DROP CONSTRAINT "MessageCitation_chunkId_fkey";

-- DropForeignKey
ALTER TABLE "MessageCitation" DROP CONSTRAINT "MessageCitation_documentId_fkey";

-- DropForeignKey
ALTER TABLE "MessageCitation" DROP CONSTRAINT "MessageCitation_messageId_fkey";

-- AlterTable
ALTER TABLE "Document" DROP COLUMN "effectiveFrom",
DROP COLUMN "effectiveTo",
DROP COLUMN "publishedAt",
ADD COLUMN     "description" TEXT,
ADD COLUMN     "documentHash" TEXT NOT NULL,
ADD COLUMN     "regNumber" TEXT NOT NULL,
ALTER COLUMN "title" SET NOT NULL,
DROP COLUMN "docType",
ADD COLUMN     "docType" "DocType" NOT NULL,
DROP COLUMN "jurisdiction",
ADD COLUMN     "jurisdiction" "Jurisdiction" NOT NULL,
ALTER COLUMN "sourceUrl" SET NOT NULL,
DROP COLUMN "language",
ADD COLUMN     "language" "Language" NOT NULL;

-- DropTable
DROP TABLE "ChatSession";

-- DropTable
DROP TABLE "Chunk";

-- DropTable
DROP TABLE "Message";

-- DropTable
DROP TABLE "MessageCitation";

-- DropTable
DROP TABLE "Test";

-- DropTable
DROP TABLE "User";

-- DropEnum
DROP TYPE "ChunkLevels";

-- DropEnum
DROP TYPE "Languaches";

-- DropEnum
DROP TYPE "Roles";

-- CreateIndex
CREATE UNIQUE INDEX "Document_regNumber_key" ON "Document"("regNumber");
