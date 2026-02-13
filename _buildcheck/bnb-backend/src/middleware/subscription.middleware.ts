import { Response } from 'express';
import { AuthenticatedRequest } from './rbac.middleware.js';
import { SubscriptionService } from '../services/subscription.service.js';

/**
 * Middleware to enforce subscription limits for specific features
 */
export const requireFeatureAccess = (featureCode: string) => {
  return async (req: AuthenticatedRequest, res: Response, next: Function) => {
    try {
      const userId = req.user!.id;
      const hasAccess = await SubscriptionService.checkFeatureAccess(userId, featureCode);

      if (!hasAccess) {
        return res.status(403).json({
          message: `Your current plan does not allow this action. Feature: ${featureCode}`,
          upgrade_required: true
        });
      }

      next();
    } catch (error: any) {
      console.error('Feature access check error:', error);
      res.status(500).json({ message: 'Error checking feature access' });
    }
  };
};

/**
 * Middleware to record feature usage (for metered features)
 */
export const recordFeatureUsage = (featureCode: string) => {
  return async (req: AuthenticatedRequest, res: Response, next: Function) => {
    try {
      const userId = req.user!.id;

      // Record usage after successful operation
      res.on('finish', async () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          await SubscriptionService.recordFeatureUsage(userId, featureCode);
        }
      });

      next();
    } catch (error: any) {
      console.error('Feature usage recording error:', error);
      // Don't block the request for recording errors
      next();
    }
  };
};

/**
 * Combined middleware for features that need both access check and usage recording
 */
export const enforceAndRecordFeature = (featureCode: string) => {
  return [requireFeatureAccess(featureCode), recordFeatureUsage(featureCode)];
};

/**
 * Alias for requireFeatureAccess for backward compatibility
 */
export const requireFeature = requireFeatureAccess;
