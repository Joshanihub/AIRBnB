import { Request, Response } from 'express';
import { SmartStayIntelligenceService } from '../services/intelligence.service.js';
import { MiraAssistantService } from '../services/mira-assistant.service.js';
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

export const assistantChat = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { message, sessionId } = req.body || {};

    if (!message || !sessionId) {
      return res.status(400).json({ message: 'message and sessionId are required' });
    }

    const result = await MiraAssistantService.chat({
      sessionId: String(sessionId),
      userId: Number(user.id),
      role: user.role,
      message: String(message)
    });

    res.json(result);
  } catch (error: any) {
    logger.error('assistantChat_error', error);
    res.status(500).json({ message: error.message });
  }
};

export const getAiRecommendations = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const limit = req.query.limit ? Number(req.query.limit) : 10;
    const recommendations = await MiraAssistantService.getPersonalizedRecommendations(Number(user.id), limit);
    res.json({ recommendations, total: recommendations.length });
  } catch (error: any) {
    logger.error('getAiRecommendations_error', error);
    res.status(500).json({ message: error.message });
  }
};

export const getAiHostInsights = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const insights = await MiraAssistantService.getHostInsights(Number(user.id));
    res.json(insights);
  } catch (error: any) {
    logger.error('getAiHostInsights_error', error);
    res.status(500).json({ message: error.message });
  }
};

export const getAiAdminInsights = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const insights = await MiraAssistantService.getAdminInsights(Number(user.id));
    res.json(insights);
  } catch (error: any) {
    logger.error('getAiAdminInsights_error', error);
    res.status(500).json({ message: error.message });
  }
};

export const generateHostDescription = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { prompt = '' } = req.body || {};
    const description = await MiraAssistantService.generateHostListingDescription(Number(user.id), String(prompt));
    res.json({ description });
  } catch (error: any) {
    logger.error('generateHostDescription_error', error);
    res.status(500).json({ message: error.message });
  }
};
