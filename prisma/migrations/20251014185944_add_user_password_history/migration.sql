-- CreateTable
CREATE TABLE "public"."user_password_history" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_password_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_password_history_userId_idx" ON "public"."user_password_history"("userId");

-- AddForeignKey
ALTER TABLE "public"."user_password_history" ADD CONSTRAINT "user_password_history_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
