-- AlterTable
ALTER TABLE "Role" ADD COLUMN "modules" TEXT[] DEFAULT ARRAY[]::TEXT[];
