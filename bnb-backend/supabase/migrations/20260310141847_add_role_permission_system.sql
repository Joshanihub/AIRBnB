-- CreateEnum
CREATE TYPE "Permission" AS ENUM ('listings_create', 'listings_update', 'listings_delete', 'listings_publish', 'listings_view_any', 'bookings_create', 'bookings_update', 'bookings_cancel', 'bookings_view_any', 'users_assign_role', 'users_impersonate', 'users_view_any', 'payments_process', 'payments_view_any', 'subscriptions_manage', 'analytics_view', 'system_configure', 'audit_view', 'messages_moderate');

-- CreateEnum
CREATE TYPE "ExperienceCategory" AS ENUM ('EXPERIENCE', 'ACTIVITY', 'ADVENTURE', 'CULTURAL', 'WILDLIFE', 'LUXURY', 'FAMILY', 'ROMANTIC', 'BUSINESS');

-- CreateEnum
CREATE TYPE "DisputeType" AS ENUM ('property_condition', 'amenities_missing', 'safety_concern', 'unauthorized_charge', 'cancellation_refund', 'host_behavior', 'guest_behavior', 'property_damage', 'other');

-- CreateEnum
CREATE TYPE "DisputeStatus" AS ENUM ('open', 'under_review', 'resolved', 'closed');

-- CreateEnum
CREATE TYPE "AIFeatureType" AS ENUM ('pricing', 'fraud_detection', 'recommendations', 'analytics', 'automation');

-- CreateEnum
CREATE TYPE "AIFeatureStatus" AS ENUM ('active', 'inactive', 'training', 'error');

-- CreateEnum
CREATE TYPE "FraudAlertType" AS ENUM ('suspicious_booking', 'fake_review', 'account_takeover', 'payment_fraud', 'identity_theft');

-- CreateEnum
CREATE TYPE "FraudSeverity" AS ENUM ('low', 'medium', 'high', 'critical');

-- CreateEnum
CREATE TYPE "FraudAlertStatus" AS ENUM ('pending', 'investigating', 'resolved', 'false_positive');

-- CreateEnum
CREATE TYPE "PricingInsightType" AS ENUM ('price_optimization', 'demand_forecast', 'competitor_analysis', 'seasonal_adjustment');

-- CreateEnum
CREATE TYPE "PricingInsightStatus" AS ENUM ('pending', 'applied', 'rejected');

-- CreateTable
CREATE TABLE "role_definitions" (
    "id" SERIAL NOT NULL,
    "name" "Role" NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "role_definitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "permission_definitions" (
    "id" SERIAL NOT NULL,
    "name" "Permission" NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "permission_definitions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "role_permissions" (
    "role_id" INTEGER NOT NULL,
    "permission_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_by" INTEGER
);

-- CreateTable
CREATE TABLE "user_roles" (
    "user_id" INTEGER NOT NULL,
    "role_id" INTEGER NOT NULL,
    "assigned_by" INTEGER,
    "assigned_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "experiences" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" "ExperienceCategory" NOT NULL DEFAULT 'EXPERIENCE',
    "location" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "duration" TEXT NOT NULL DEFAULT 'Flexible',
    "max_group_size" INTEGER NOT NULL DEFAULT 2,
    "images" JSONB NOT NULL DEFAULT '[]',
    "host_id" INTEGER NOT NULL,
    "rating" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "review_count" INTEGER NOT NULL DEFAULT 0,
    "eco_score" DOUBLE PRECISION DEFAULT 0.0,
    "eco_verified" BOOLEAN NOT NULL DEFAULT false,
    "sustainability_tags" JSONB DEFAULT '[]',
    "is_fixed_price" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experience_bookings" (
    "id" SERIAL NOT NULL,
    "experience_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "booking_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "scheduled_date" TIMESTAMP(3) NOT NULL,
    "guests" INTEGER NOT NULL DEFAULT 1,
    "total_price" DOUBLE PRECISION NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "status" "BookingStatus" NOT NULL DEFAULT 'pending',
    "special_requests" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "experience_bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experience_reviews" (
    "id" SERIAL NOT NULL,
    "experience_id" INTEGER NOT NULL,
    "user_id" INTEGER NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "experience_reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "disputes" (
    "id" SERIAL NOT NULL,
    "booking_id" INTEGER,
    "user_id" INTEGER NOT NULL,
    "type" "DisputeType" NOT NULL,
    "description" TEXT NOT NULL,
    "evidence_url" TEXT,
    "status" "DisputeStatus" NOT NULL DEFAULT 'open',
    "admin_notes" TEXT,
    "resolution" TEXT,
    "resolved_by" INTEGER,
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "disputes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_features" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "type" "AIFeatureType" NOT NULL,
    "status" "AIFeatureStatus" NOT NULL DEFAULT 'active',
    "model_name" TEXT NOT NULL,
    "model_version" TEXT NOT NULL,
    "parameters" JSONB DEFAULT '{}',
    "accuracy" DOUBLE PRECISION DEFAULT 0.0,
    "processing_time" INTEGER DEFAULT 0,
    "uptime" DOUBLE PRECISION DEFAULT 0.0,
    "revenue_impact" DOUBLE PRECISION DEFAULT 0.0,
    "fraud_reduction" DOUBLE PRECISION DEFAULT 0.0,
    "efficiency_gain" DOUBLE PRECISION DEFAULT 0.0,
    "last_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_features_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fraud_alerts" (
    "id" SERIAL NOT NULL,
    "user_id" INTEGER NOT NULL,
    "type" "FraudAlertType" NOT NULL,
    "severity" "FraudSeverity" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "status" "FraudAlertStatus" NOT NULL DEFAULT 'pending',
    "metadata" JSONB DEFAULT '{}',
    "actions" JSONB DEFAULT '[]',
    "resolved_by" INTEGER,
    "resolved_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "fraud_alerts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pricing_insights" (
    "id" SERIAL NOT NULL,
    "property_id" INTEGER NOT NULL,
    "type" "PricingInsightType" NOT NULL,
    "current_price" DOUBLE PRECISION NOT NULL,
    "suggested_price" DOUBLE PRECISION NOT NULL,
    "potential_revenue" DOUBLE PRECISION NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL,
    "reasoning" TEXT NOT NULL,
    "timeframe" TEXT NOT NULL,
    "factors" JSONB DEFAULT '[]',
    "status" "PricingInsightStatus" NOT NULL DEFAULT 'pending',
    "applied_by" INTEGER,
    "applied_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pricing_insights_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "role_definitions_name_key" ON "role_definitions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "permission_definitions_name_key" ON "permission_definitions"("name");

-- CreateIndex
CREATE UNIQUE INDEX "role_permissions_role_id_permission_id_key" ON "role_permissions"("role_id", "permission_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_roles_user_id_role_id_key" ON "user_roles"("user_id", "role_id");

-- CreateIndex
CREATE UNIQUE INDEX "experience_reviews_experience_id_user_id_key" ON "experience_reviews"("experience_id", "user_id");

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role_definitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_fkey" FOREIGN KEY ("permission_id") REFERENCES "permission_definitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "role_definitions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiences" ADD CONSTRAINT "experiences_host_id_fkey" FOREIGN KEY ("host_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experience_bookings" ADD CONSTRAINT "experience_bookings_experience_id_fkey" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experience_bookings" ADD CONSTRAINT "experience_bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experience_reviews" ADD CONSTRAINT "experience_reviews_experience_id_fkey" FOREIGN KEY ("experience_id") REFERENCES "experiences"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experience_reviews" ADD CONSTRAINT "experience_reviews_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_resolved_by_fkey" FOREIGN KEY ("resolved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disputes" ADD CONSTRAINT "disputes_booking_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fraud_alerts" ADD CONSTRAINT "fraud_alerts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fraud_alerts" ADD CONSTRAINT "fraud_alerts_resolved_by_fkey" FOREIGN KEY ("resolved_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pricing_insights" ADD CONSTRAINT "pricing_insights_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "Room"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pricing_insights" ADD CONSTRAINT "pricing_insights_applied_by_fkey" FOREIGN KEY ("applied_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
