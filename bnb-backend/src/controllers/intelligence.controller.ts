import { Request, Response } from 'express';
import { SmartStayIntelligenceService } from '../services/intelligence.service.js';
import logger from '../utils/logger.js';

export const getClientInsights = async (req: Request, res: Response) => {
    const { roomId } = req.params;
    const userId = (req as any).user.id;

    try {
        const insights = await SmartStayIntelligenceService.getClientInsights(userId, parseInt(roomId));
        if (!insights) return res.status(404).json({ message: "Intelligence profile not ready for this stay." });

        res.json(insights);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getAdminInsights = async (req: Request, res: Response) => {
    const { roomId } = req.params;

    try {
        const insights = await SmartStayIntelligenceService.getAdminInsights(parseInt(roomId));
        if (!insights) return res.status(404).json({ message: "Predictive data not available for this asset." });

        res.json(insights);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
