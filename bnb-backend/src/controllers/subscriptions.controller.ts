import { Response, NextFunction } from 'express';
import subscriptionsService from '../services/subscriptions.service.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import logger from '../utils/logger.js';

export const getPlans = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const plans = await subscriptionsService.getPlans();
    res.status(200).json({ success: true, data: plans });
  } catch (err: any) {
    logger.error(`Get plans error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve plans', error: err.message });
  }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const subscription = await subscriptionsService.getCurrentSubscription(req.user.id);
    res.status(200).json({ success: true, data: subscription });
  } catch (err: any) {
    logger.error(`Get subscription error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve subscription', error: err.message });
  }
};

export const getUsage = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const usage = await subscriptionsService.getUsage(req.user.id);
    res.status(200).json({ success: true, data: usage });
  } catch (err: any) {
    logger.error(`Get usage error: ${err.message}`);
    res.status(500).json({ message: 'Failed to retrieve usage', error: err.message });
  }
};

export const upgrade = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const { plan_id } = req.body;
    if (!plan_id) {
      res.status(400).json({ message: 'Missing plan_id' });
      return;
    }
    const result = await subscriptionsService.upgrade(req.user.id, plan_id);
    res.status(200).json({ success: true, data: result, message: 'Upgraded successfully' });
  } catch (err: any) {
    logger.error(`Upgrade error: ${err.message}`);
    res.status(500).json({ message: 'Failed to upgrade', error: err.message });
  }
};

export const downgrade = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const { plan_id } = req.body;
    if (!plan_id) {
      res.status(400).json({ message: 'Missing plan_id' });
      return;
    }
    const result = await subscriptionsService.downgrade(req.user.id, plan_id);
    res.status(200).json({ success: true, data: result, message: 'Downgraded successfully' });
  } catch (err: any) {
    logger.error(`Downgrade error: ${err.message}`);
    res.status(500).json({ message: 'Failed to downgrade', error: err.message });
  }
};

export const cancel = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const result = await subscriptionsService.cancel(req.user.id);
    res.status(200).json({ success: true, data: result, message: 'Cancelled successfully' });
  } catch (err: any) {
    logger.error(`Cancel error: ${err.message}`);
    res.status(500).json({ message: 'Failed to cancel', error: err.message });
  }
};

export const resume = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    const result = await subscriptionsService.resume(req.user.id);
    res.status(200).json({ success: true, data: result, message: 'Resumed successfully' });
  } catch (err: any) {
    logger.error(`Resume error: ${err.message}`);
    res.status(500).json({ message: 'Failed to resume', error: err.message });
  }
};

// Aliases for /subscribe and /create matching frontend logic
export const subscribe = upgrade;
export const create = upgrade;

// Stub for /upgrades and /downgrades (paths available)
export const getAvailablePaths = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Return all plans as available paths for now
    const plans = await subscriptionsService.getPlans();
    res.status(200).json({ success: true, data: plans });
  } catch (err: any) {
    res.status(500).json({ message: 'Failed to retrieve paths', error: err.message });
  }
};
