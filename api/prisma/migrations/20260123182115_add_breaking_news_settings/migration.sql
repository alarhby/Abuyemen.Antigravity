-- AlterTable
ALTER TABLE "NewsSettings" ADD COLUMN     "breakingTimeWindow" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN     "maxBreakingNews" INTEGER NOT NULL DEFAULT 5;
