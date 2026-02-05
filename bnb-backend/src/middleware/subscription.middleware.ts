import { Request, Response, NextFunction } from 'express';
import { SubscriptionService } from '../services/subscription.service.js';
import logger from '../utils/logger.js';

/**
 * Middleware to enforce subscription-based feature gating.
 * @param featureCode The unique code of the feature to check.
 */
export const requireFeature = (featureCode: string) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        return res.status(401).json({
            message: 'Authentication required for feature access verification.',
            code: 'AUTH_REQUIRED'
        });
      }

      const hasAccess = await SubscriptionService.checkFeatureAccess(userId, featureCode);

      if (!hasAccess) {
        logger.warn(`User ${userId} attempted to access gated feature: ${featureCode}`);
        return res.status(403).json({
          message: `Your current plan does not include access to the '${featureCode.replace(/_/g, ' ')}' feature.`,
          code: 'SUBSCRIPTION_GATED',
          feature: featureCode,
          upgradeRequired: true
        });
      }

      next();
    } catch (error: any) {
      logger.error(`Subscription middleware error: ${error.message}`);
      res.status(500).json({ message: 'Internal validation error during feature gating.' });
    }
  };
};
