/*
  Warnings:

  - Made the column `code_recharge` on table `Carterecharge` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Carterecharge" ALTER COLUMN "code_recharge" SET NOT NULL;
