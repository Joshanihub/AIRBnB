import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { Plan, Subscription } from '@prisma/client';

export class SubscriptionService {
    /**
     * Checks if a user has access to a specific feature based on their active subscription.
     */
    static async checkFeatureAccess(userId: number, featureCode: string): Promise<boolean> {
        try {
            const activeSubscription = await this.getActiveSubscription(userId);

            if (!activeSubscription) {
                return this.checkDefaultAccess(userId, featureCode);
            }

            const featureEntry = (activeSubscription.Plan as any).PlanFeature.find(
                (pf: any) => pf.Feature.code === featureCode
            );

            if (!featureEntry) return false;

            // Check for usage limits
            if (featureEntry.limit !== null) {
                const startOfMonth = new Date();
                startOfMonth.setDate(1);
                startOfMonth.setHours(0, 0, 0, 0);

                const currentUsage = await this.getFeatureUsage(userId, featureEntry.Feature.id, startOfMonth);
                if (currentUsage >= featureEntry.limit) {
                    logger.warn(`User ${userId} reached limit for feature ${featureCode}`);
                    return false;
                }
            }

            return true;
        } catch (error: any) {
            logger.error(`Feature access check failed: ${error.message}`);
            return false;
        }
    }

    /**
     * Increments usage for a specific feature.
     */
    static async recordFeatureUsage(userId: number, featureCode: string) {
        try {
            const feature = await prisma.feature.findUnique({ where: { code: featureCode } });
            if (!feature) return;

            const startOfMonth = new Date();
            startOfMonth.setDate(1);
            startOfMonth.setHours(0, 0, 0, 0);

            const endOfMonth = new Date(startOfMonth);
            endOfMonth.setMonth(endOfMonth.getMonth() + 1);

            await prisma.usageRecord.upsert({
                where: {
                    user_id_feature_id_period_start: {
                        user_id: userId,
                        feature_id: feature.id,
                        period_start: startOfMonth,
                    },
                },
                update: {
                    count: { increment: 1 },
                    updated_at: new Date(),
                },
                create: {
                    user_id: userId,
                    feature_id: feature.id,
                    period_start: startOfMonth,
                    period_end: endOfMonth,
                    count: 1,
                    updated_at: new Date(),
                },
            });
        } catch (error: any) {
            logger.error(`Usage recording failed: ${error.message}`);
        }
    }

    /**
     * Retrieves the active subscription for a user.
     */
    static async getActiveSubscription(userId: number) {
        return prisma.subscription.findFirst({
            where: {
                user_id: userId,
                status: 'active',
                ends_at: { gte: new Date() },
            },
            include: {
                Plan: {
                    include: {
                        PlanFeature: {
                            include: {
                                Feature: true,
                            },
                        },
                    },
                },
            },
        });
    }

    private static async getFeatureUsage(userId: number, featureId: number, periodStart: Date) {
        const record = await prisma.usageRecord.findUnique({
            where: {
                user_id_feature_id_period_start: {
                    user_id: userId,
                    feature_id: featureId,
                    period_start: periodStart,
                },
            },
        });
        return record?.count || 0;
    }

    private static async checkDefaultAccess(userId: number, featureCode: string): Promise<boolean> {
        const user = await prisma.user.findUnique({ where: { id: userId } });
        if (!user) return false;

        // Default plans for users without an active paid subscription
        const defaultPlanName = user.role === 'SUPER_ADMIN' ? 'Starter' : 'Free';
        const defaultPlan = await prisma.plan.findFirst({
            where: { name: defaultPlanName, is_active: true },
            include: {
                PlanFeature: {
                    include: { Feature: true },
                },
            },
        });

        return defaultPlan?.PlanFeature.some((pf: any) => pf.Feature.code === featureCode) || false;
    }

    /**
     * Subscribes a user to a plan, handling trials and period calculations.
     */
    static async subscribe(userId: number, planId: number) {
        const plan = await prisma.plan.findUnique({ where: { id: planId } });
        if (!plan) throw new Error('Plan not found');

        const now = new Date();
        const endsAt = new Date(now);

        // Handle trial period if applicable
        if (plan.trial_days > 0) {
            // Check if user has already had a trial for this plan or any plan
            const hadPreviousSub = await prisma.subscription.findFirst({
                where: { user_id: userId }
            });

            if (!hadPreviousSub) {
                endsAt.setDate(endsAt.getDate() + plan.trial_days);
            } else {
                // If they had a previous sub, they don't get another trial
                if (plan.interval === 'monthly') endsAt.setMonth(endsAt.getMonth() + 1);
                else endsAt.setFullYear(endsAt.getFullYear() + 1);
            }
        } else {
            if (plan.interval === 'monthly') endsAt.setMonth(endsAt.getMonth() + 1);
            else endsAt.setFullYear(endsAt.getFullYear() + 1);
        }

        return prisma.subscription.upsert({
            where: {
                id: (await prisma.subscription.findFirst({ where: { user_id: userId } }))?.id || 0
            },
            update: {
                plan_id: planId,
                status: 'active',
                starts_at: now,
                ends_at: endsAt,
                auto_renew: true,
                updated_at: now,
            },
            create: {
                user_id: userId,
                plan_id: planId,
                status: 'active',
                starts_at: now,
                ends_at: endsAt,
                auto_renew: true,
                updated_at: now,
            },
        });
    }

    static async getAvailablePlans() {
        return prisma.plan.findMany({
            where: { is_active: true },
            include: {
                PlanFeature: {
                    include: { Feature: true },
                },
            },
            orderBy: { price: 'asc' }
        });
    }
}
