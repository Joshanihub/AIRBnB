import { Request, Response } from 'express';
import { SubscriptionService } from '../services/subscription.service';
import logger from '../utils/logger';
import prisma from '../config/db';

export const getMySubscription = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user.id;
        const subscription = await SubscriptionService.getUserSubscription(userId);
        res.json(subscription);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getPlans = async (req: Request, res: Response) => {
    try {
        const type = req.query.type as 'CLIENT' | 'ADMIN' || 'CLIENT';
        const plans = await SubscriptionService.getAvailablePlans(type);
        res.json(plans);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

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
