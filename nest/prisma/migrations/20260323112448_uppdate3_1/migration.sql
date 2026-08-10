-- DropForeignKey
ALTER TABLE "DocumentVersion" DROP CONSTRAINT "DocumentVersion_officialStatusId_fkey";

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "primaryTypeId" INTEGER;

-- AddForeignKey
ALTER TABLE "DocumentVersion" ADD CONSTRAINT "DocumentVersion_officialStatusId_fkey" FOREIGN KEY ("officialStatusId") REFERENCES "RefStatus"("id") ON DELETE CASCADE ON UPDATE CASCADE;
