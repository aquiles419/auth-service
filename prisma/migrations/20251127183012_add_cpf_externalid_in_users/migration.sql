/*
  Warnings:

  - A unique constraint covering the columns `[CPF]` on the table `users` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[externalId]` on the table `users` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "public"."users" ADD COLUMN     "CPF" TEXT,
ADD COLUMN     "externalId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "users_CPF_key" ON "public"."users"("CPF");

-- CreateIndex
CREATE UNIQUE INDEX "users_externalId_key" ON "public"."users"("externalId");
