-- CreateEnum
CREATE TYPE "LearningEventType" AS ENUM ('TRAINING', 'PRESENTATION');

-- CreateEnum
CREATE TYPE "LearningEventStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHED');

-- AlterTable
ALTER TABLE "Course" ADD COLUMN     "priceUzs" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "LearningEvent" (
    "id" TEXT NOT NULL,
    "type" "LearningEventType" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "slides" JSONB,
    "status" "LearningEventStatus" NOT NULL DEFAULT 'DRAFT',
    "scheduledAt" TIMESTAMP(3),
    "creatorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LearningEvent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "LearningEvent_creatorId_status_scheduledAt_idx" ON "LearningEvent"("creatorId", "status", "scheduledAt");

-- CreateIndex
CREATE INDEX "LearningEvent_status_scheduledAt_idx" ON "LearningEvent"("status", "scheduledAt");

-- AddForeignKey
ALTER TABLE "LearningEvent" ADD CONSTRAINT "LearningEvent_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
