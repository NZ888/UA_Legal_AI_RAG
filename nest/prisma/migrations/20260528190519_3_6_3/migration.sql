/*
  Warnings:

  - You are about to drop the column `contentLenght` on the `Chunk` table. All the data in the column will be lost.
  - Added the required column `contentLength` to the `Chunk` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Chunk" DROP COLUMN "contentLenght",
ADD COLUMN     "contentLength" INTEGER NOT NULL;
