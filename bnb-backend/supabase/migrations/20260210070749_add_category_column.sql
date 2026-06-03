-- CreateEnum
CREATE TYPE "RoomCategory" AS ENUM ('STAY', 'EXPERIENCE', 'SERVICE');

-- CreateEnum
CREATE TYPE "MediaType" AS ENUM ('IMAGE', 'VIDEO', 'DOCUMENT');

-- CreateEnum
CREATE TYPE "ModerationStatus" AS ENUM ('pending', 'approved', 'rejected', 'flagged');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PaymentStatus" ADD VALUE 'completed';
ALTER TYPE "PaymentStatus" ADD VALUE 'partially_refunded';

-- AlterTable
ALTER TABLE "Plan" ADD COLUMN     "trial_days" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Room" ADD COLUMN     "category" "RoomCategory" NOT NULL DEFAULT 'STAY',
ADD COLUMN     "location" TEXT;

-- AlterTable
ALTER TABLE "Subscription" ADD COLUMN     "ends_at" TIMESTAMP(3),
ADD COLUMN     "grace_period_end" TIMESTAMP(3),
ADD COLUMN     "pending_plan_id" INTEGER,
ADD COLUMN     "trial_end" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "SubscriptionPayment" (
    "id" SERIAL NOT NULL,
    "subscription_id" INTEGER NOT NULL,
    "mpesa_transaction_id" TEXT,
    "checkout_request_id" TEXT,
    "amount" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "PaymentStatus" NOT NULL DEFAULT 'pending',
    "paid_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubscriptionPayment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_2fa_secrets" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "secret" TEXT NOT NULL,
    "backup_codes" TEXT[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_2fa_secrets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Media" (
    "id" SERIAL NOT NULL,
    "url" TEXT NOT NULL,
    "type" "MediaType" NOT NULL DEFAULT 'IMAGE',
    "entity_type" TEXT NOT NULL,
    "entity_id" INTEGER NOT NULL,
    "alt_text" TEXT,
    "file_size" INTEGER,
    "width" INTEGER,
    "height" INTEGER,
    "moderation_status" "ModerationStatus" NOT NULL DEFAULT 'pending',
    "moderation_note" TEXT,
    "moderated_by_admin" INTEGER,
    "moderated_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Media_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SubscriptionPayment_mpesa_transaction_id_key" ON "SubscriptionPayment"("mpesa_transaction_id");

-- CreateIndex
CREATE UNIQUE INDEX "SubscriptionPayment_checkout_request_id_key" ON "SubscriptionPayment"("checkout_request_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_2fa_secrets_user_id_key" ON "user_2fa_secrets"("user_id");

-- AddForeignKey
ALTER TABLE "SubscriptionPayment" ADD CONSTRAINT "SubscriptionPayment_subscription_id_fkey" FOREIGN KEY ("subscription_id") REFERENCES "Subscription"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_2fa_secrets" ADD CONSTRAINT "user_2fa_secrets_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
