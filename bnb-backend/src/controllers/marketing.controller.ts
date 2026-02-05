import { Request, Response } from 'express';
import { RecommendationService } from '../services/recommendation.service.js';
import prisma from '../config/db.js';

export const getPersonalizedOffers = async (req: Request, res: Response) => {
    const userId = (req as any).user.id;
    try {
        const offers = await RecommendationService.generatePersonalizedOffers(userId);
        res.json(offers);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getMarketTrends = async (req: Request, res: Response) => {
    // Analytics for admins
    try {
        const topOutcomes = await prisma.$queryRaw`
            SELECT jsonb_object_keys(outcomes) as outcome, SUM((outcomes->>jsonb_object_keys(outcomes))::int) as count
            FROM "Room"
            WHERE outcomes IS NOT NULL
            GROUP BY outcome
            ORDER BY count DESC
            LIMIT 5
        `;
        res.json(topOutcomes);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
}
