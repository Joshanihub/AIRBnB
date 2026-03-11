import { Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import prisma from '../config/db.js';
import { AuthRequest } from './auth.middleware.js';

export type { AuthRequest as AuthenticatedRequest };

export const requireRole = (roles: Role[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) return res.status(401).json({ message: 'Authentication required' });
        
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
        }
        
        next();
    };
};

export const requireOwnership = (resourceType: 'property' | 'booking') => {
    return async (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) return res.status(401).json({ message: 'Authentication required' });

        const resourceId = parseInt(req.params.id || req.params.propertyId || req.params.bookingId);
        if (!resourceId) return res.status(400).json({ message: 'Resource ID required' });

        try {
            let ownerId: number | null = null;
            if (resourceType === 'property') {
                const resource = await prisma.room.findUnique({ where: { id: resourceId }, select: { owner_id: true } });
                ownerId = resource?.owner_id || null;
            } else if (resourceType === 'booking') {
                const resource = await prisma.booking.findUnique({
                    where: { id: resourceId },
                    include: { Room: { select: { owner_id: true } } }
                });
                ownerId = resource?.Room?.owner_id || resource?.user_id || null;
            }

            if (ownerId === null) return res.status(404).json({ message: 'Resource not found' });

            // SUPER_ADMIN has full access
            if (req.user.role === Role.SUPER_ADMIN) {
                return next();
            }

            if (req.user.id !== ownerId) return res.status(403).json({ message: 'Access denied: You do not own this resource' });

            next();
        } catch (error) {
            return res.status(500).json({ message: 'Ownership check failed' });
        }
    };
};

export const requireFeature = (featureCode: string, enforceUsage: boolean = false) => {
    return async (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) return res.status(401).json({ message: 'Authentication required' });

        try {
            // Check if user has an active subscription
            const subscription = await prisma.subscription.findFirst({
                where: {
                    user_id: req.user.id,
                    status: 'active',
                    current_period_end: { gte: new Date() }
                },
                include: { Plan: { include: { PlanFeature: { include: { Feature: true } } } } }
            });

            if (!subscription) {
                return res.status(403).json({ message: 'Active subscription required' });
            }

            // Check if the plan includes the required feature
            const planFeatures = subscription.Plan.PlanFeature;
            const feature = planFeatures.find((pf: any) => pf.Feature.code === featureCode);

            if (!feature) {
                return res.status(403).json({ message: `Feature ${featureCode} not included in your plan` });
            }

            // If enforceUsage is true, check usage limits
            if (enforceUsage) {
                const startOfMonth = new Date();
                startOfMonth.setDate(1);
                startOfMonth.setHours(0, 0, 0, 0);

                const usageRecord = await prisma.usageRecord.findUnique({
                    where: {
                        user_id_feature_id_period_start: {
                            user_id: req.user.id,
                            feature_id: feature.Feature.id,
                            period_start: startOfMonth
                        }
                    }
                });

                if (feature.limit && usageRecord && usageRecord.count >= feature.limit) {
                    return res.status(403).json({ message: `Usage limit exceeded for feature ${featureCode}` });
                }
            }

            next();
        } catch (error) {
            return res.status(500).json({ message: 'Feature check failed' });
        }
    };
};

export const requireHostApproval = async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Authentication required' });

    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { role: true, host_approved: true }
        });

        if (!user || user.role !== Role.HOST) {
            return res.status(403).json({ message: 'Host access required' });
        }

        if (!user.host_approved) {
            return res.status(403).json({ message: 'Host approval required' });
        }

        next();
    } catch (error) {
        return res.status(500).json({ message: 'Host approval check failed' });
    }
};
