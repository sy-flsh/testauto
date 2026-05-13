-- AlterEnum
ALTER TYPE "TestResultStatus" ADD VALUE 'skipped';

-- AlterTable
ALTER TABLE "TestRun" ADD COLUMN     "description" TEXT;
