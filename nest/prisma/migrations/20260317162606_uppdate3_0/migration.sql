/*
  Warnings:

  - You are about to drop the column `status` on the `Document` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `DocumentVersion` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Document" DROP COLUMN "status";

-- AlterTable
ALTER TABLE "DocumentVersion" DROP COLUMN "status";

-- DropEnum
DROP TYPE "DocumentStatus";
