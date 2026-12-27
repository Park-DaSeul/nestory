/*
  Warnings:

  - You are about to drop the column `status` on the `Image` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[key]` on the table `Image` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `userId` to the `Image` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Image" DROP COLUMN "status",
ADD COLUMN     "userId" UUID NOT NULL;

-- DropEnum
DROP TYPE "ImageStatus";

-- CreateIndex
CREATE UNIQUE INDEX "Image_key_key" ON "Image"("key");

-- CreateIndex
CREATE INDEX "Image_clothingItemId_createdAt_idx" ON "Image"("clothingItemId", "createdAt");

-- AddForeignKey
ALTER TABLE "Image" ADD CONSTRAINT "Image_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
