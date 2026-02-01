import { Request, Response } from 'express';
import { SubscriptionService } from './src/services/subscription.service';
import logger from './src/utils/logger';
import prisma from './src/config/db';

console.log('1. Imports loaded');

export const getMySubscription = async (req: Request, res: Response) => {
    console.log('2. getMySubscription called');
    try {
        const userId = (req as any).user.id;
        const subscription = await SubscriptionService.getUserSubscription(userId);
        res.json(subscription);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

console.log('3. getMySubscription exported:', typeof getMySubscription);

export const getPlans = async (req: Request, res: Response) => {
    try {
        const type = req.query.type as 'CLIENT' | 'ADMIN' || 'CLIENT';
        const plans = await SubscriptionService.getAvailablePlans(type);
        res.json(plans);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

console.log('4. getPlans exported:', typeof getPlans);

export const subscribe = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const { planId } = req.body;

        if (!planId) return res.status(400).json({ message: "Plan ID is required" });

        const subscription = await SubscriptionService.subscribe(userId, parseInt(planId));

        // Log the plan change for audit
        await prisma.auditLog.create({
            data: {
                user_id: userId,
                action: 'PLAN_CHANGE',
                entity: 'subscription',
                entity_id: subscription.id,
                new_values: { planId }
            }
        });

        res.json({ message: "Successfully subscribed", subscription });
    } catch (error: any) {
        logger.error(`Subscription error: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
};

console.log('5. subscribe exported:', typeof subscribe);

console.log('6. Controller module loaded successfully');
