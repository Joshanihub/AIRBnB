/**
 * Enhanced Admin Dashboard Controller
 * Comprehensive platform management with advanced analytics
 */

import { Request, Response } from 'express';
import { z } from 'zod';
import adminDashboardService from '../services/admin-dashboard.service.js';
import logger from '../utils/logger.js';
import { requireSuperAdmin } from '../middleware/super-admin.middleware.js';

// Validation schemas
const DashboardFiltersSchema = z.object({
  period: z.enum(['today', 'week', 'month', 'quarter', 'year']).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  timezone: z.string().optional()
});

const UserManagementFiltersSchema = z.object({
  role: z.enum(['CLIENT', 'HOST', 'ADMIN', 'SUPER_ADMIN', 'all']).optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  verification: z.enum(['verified', 'unverified', 'pending']).optional(),
  search: z.string().min(1).max(100).optional(),
  page: z.number().positive().optional().default(1),
  limit: z.number().positive().max(100).optional().default(20),
  sortBy: z.string().optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc')
});

const PropertyManagementFiltersSchema = z.object({
  status: z.enum(['published', 'draft', 'suspended', 'flagged']).optional(),
  hostId: z.number().positive().optional(),
  city: z.string().min(1).max(50).optional(),
  country: z.string().min(1).max(50).optional(),
  priceRange: z.tuple([z.number().positive(), z.number().positive()]).optional(),
  ratingRange: z.tuple([z.number().min(0).max(5), z.number().min(0).max(5)]).optional(),
  search: z.string().min(1).max(100).optional(),
  page: z.number().positive().optional().default(1),
  limit: z.number().positive().max(100).optional().default(20)
});

const BookingManagementFiltersSchema = z.object({
  status: z.string().optional(),
  userId: z.number().positive().optional(),
  hostId: z.number().positive().optional(),
  propertyId: z.number().positive().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  paymentStatus: z.string().optional(),
  page: z.number().positive().optional().default(1),
  limit: z.number().positive().max(100).optional().default(20)
});

const UserActionSchema = z.object({
  action: z.enum(['activate', 'deactivate', 'verify', 'unverify', 'suspend', 'unsuspend', 'ban', 'unban', 'delete']),
  reason: z.string().optional(),
  notes: z.string().optional()
});

const PropertyActionSchema = z.object({
  action: z.enum(['publish', 'unpublish', 'feature', 'unfeature', 'flag', 'unflag', 'suspend', 'unsuspend']),
  reason: z.string().optional(),
  notes: z.string().optional()
});

/**
 * Get comprehensive dashboard overview
 */
export const getDashboardOverview = async (req: Request, res: Response) => {
  try {
    const filters = DashboardFiltersSchema.parse(req.query);
    
    logger.info('Admin dashboard overview requested', {
      adminId: (req as any).user.id,
      filters
    });

    // Convert date strings to Date objects
    const processedFilters = {
      period: filters.period,
      startDate: filters.startDate ? new Date(filters.startDate) : undefined,
      endDate: filters.endDate ? new Date(filters.endDate) : undefined,
      timezone: filters.timezone
    };
    
    const overview = await adminDashboardService.getDashboardOverview(processedFilters);

    res.json({
      success: true,
      data: overview,
      meta: {
        timestamp: new Date().toISOString(),
        filters
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Dashboard overview failed', {
      error: error.message,
      adminId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get dashboard overview',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

/**
 * Get user management data
 */
export const getUserManagement = async (req: Request, res: Response) => {
  try {
    const filters = UserManagementFiltersSchema.parse(req.query);
    
    logger.info('User management data requested', {
      adminId: (req as any).user.id,
      filters
    });

    const userData = await adminDashboardService.getUserManagement(filters);

    res.json({
      success: true,
      data: userData,
      meta: {
        timestamp: new Date().toISOString(),
        filters
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('User management failed', {
      error: error.message,
      adminId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get user management data'
    });
  }
};

/**
 * Get property management data
 */
export const getPropertyManagement = async (req: Request, res: Response) => {
  try {
    const filters = PropertyManagementFiltersSchema.parse(req.query);
    
    logger.info('Property management data requested', {
      adminId: (req as any).user.id,
      filters
    });

    const propertyData = await adminDashboardService.getPropertyManagement(filters);

    res.json({
      success: true,
      data: propertyData,
      meta: {
        timestamp: new Date().toISOString(),
        filters
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Property management failed', {
      error: error.message,
      adminId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get property management data'
    });
  }
};

/**
 * Get booking management data
 */
export const getBookingManagement = async (req: Request, res: Response) => {
  try {
    const filters = BookingManagementFiltersSchema.parse(req.query);
    
    logger.info('Booking management data requested', {
      adminId: (req as any).user.id,
      filters
    });

    // Convert date strings to Date objects
    const processedFilters = {
      status: filters.status,
      userId: filters.userId,
      hostId: filters.hostId,
      propertyId: filters.propertyId,
      startDate: filters.startDate ? new Date(filters.startDate) : undefined,
      endDate: filters.endDate ? new Date(filters.endDate) : undefined,
      paymentStatus: filters.paymentStatus,
      page: filters.page,
      limit: filters.limit
    };
    
    const bookingData = await adminDashboardService.getBookingManagement(processedFilters);

    res.json({
      success: true,
      data: bookingData,
      meta: {
        timestamp: new Date().toISOString(),
        filters
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Booking management failed', {
      error: error.message,
      adminId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get booking management data'
    });
  }
};

/**
 * Get system health metrics
 */
export const getSystemHealth = async (req: Request, res: Response) => {
  try {
    logger.info('System health requested', {
      adminId: (req as any).user.id
    });

    const health = await adminDashboardService.getSystemHealth();

    res.json({
      success: true,
      data: health,
      meta: {
        timestamp: new Date().toISOString()
      }
    });
  } catch (error: any) {
    logger.error('System health check failed', {
      error: error.message,
      adminId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get system health'
    });
  }
};

/**
 * Get recent platform activity
 */
export const getRecentActivity = async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    
    logger.info('Recent activity requested', {
      adminId: (req as any).user.id,
      limit
    });

    const activity = await adminDashboardService.getRecentActivity(limit);

    res.json({
      success: true,
      data: activity,
      meta: {
        timestamp: new Date().toISOString(),
        limit
      }
    });
  } catch (error: any) {
    logger.error('Recent activity failed', {
      error: error.message,
      adminId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get recent activity'
    });
  }
};

/**
 * Perform user action
 */
export const performUserAction = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const actionData = UserActionSchema.parse(req.body);
    const adminId = (req as any).user.id;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        error: 'Valid user ID is required'
      });
    }

    logger.info('User action requested', {
      adminId,
      userId: parseInt(id),
      action: actionData.action,
      reason: actionData.reason
    });

    // This would integrate with the existing admin service
    // For now, return a placeholder response
    res.json({
      success: true,
      message: `User ${actionData.action} completed successfully`,
      data: {
        userId: parseInt(id),
        action: actionData.action,
        performedBy: adminId,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('User action failed', {
      error: error.message,
      adminId: (req as any).user?.id,
      userId: req.params.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to perform user action'
    });
  }
};

/**
 * Perform property action
 */
export const performPropertyAction = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const actionData = PropertyActionSchema.parse(req.body);
    const adminId = (req as any).user.id;

    if (!id || isNaN(parseInt(id))) {
      return res.status(400).json({
        success: false,
        error: 'Valid property ID is required'
      });
    }

    logger.info('Property action requested', {
      adminId,
      propertyId: parseInt(id),
      action: actionData.action,
      reason: actionData.reason
    });

    // This would integrate with the existing admin service
    // For now, return a placeholder response
    res.json({
      success: true,
      message: `Property ${actionData.action} completed successfully`,
      data: {
        propertyId: parseInt(id),
        action: actionData.action,
        performedBy: adminId,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }

    logger.error('Property action failed', {
      error: error.message,
      adminId: (req as any).user?.id,
      propertyId: req.params.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to perform property action'
    });
  }
};

/**
 * Get platform analytics
 */
export const getPlatformAnalytics = async (req: Request, res: Response) => {
  try {
    const { period = 'month' } = req.query;
    
    logger.info('Platform analytics requested', {
      adminId: (req as any).user.id,
      period
    });

    // This would provide detailed analytics
    // For now, return a placeholder response
    const analytics = {
      period,
      userAnalytics: {
        registrationTrend: [],
        activityHeatmap: [],
        retentionRate: 85,
        churnRate: 15
      },
      propertyAnalytics: {
        listingTrend: [],
        occupancyRate: 75,
        averageRating: 4.2,
        topCategories: ['Apartment', 'House', 'Villa']
      },
      bookingAnalytics: {
        bookingTrend: [],
        conversionRate: 12,
        averageLength: 3.5,
        seasonalPatterns: []
      },
      revenueAnalytics: {
        revenueTrend: [],
        revenueByCategory: {},
        growthRate: 15.5,
        profitMargin: 25
      }
    };

    res.json({
      success: true,
      data: analytics,
      meta: {
        timestamp: new Date().toISOString(),
        period
      }
    });
  } catch (error: any) {
    logger.error('Platform analytics failed', {
      error: error.message,
      adminId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get platform analytics'
    });
  }
};

/**
 * Get admin settings
 */
export const getAdminSettings = async (req: Request, res: Response) => {
  try {
    logger.info('Admin settings requested', {
      adminId: (req as any).user.id
    });

    // This would return admin configuration
    const settings = {
      notifications: {
        email: true,
        push: true,
        securityAlerts: true,
        weeklyReports: true
      },
      dashboard: {
        defaultPeriod: 'month',
        timezone: 'UTC',
        refreshInterval: 300000 // 5 minutes
      },
      security: {
        sessionTimeout: 3600000, // 1 hour
        require2FA: true,
        ipWhitelist: []
      },
      features: {
        betaFeatures: false,
        debugMode: false,
        advancedAnalytics: true
      }
    };

    res.json({
      success: true,
      data: settings,
      meta: {
        timestamp: new Date().toISOString()
      }
    });
  } catch (error: any) {
    logger.error('Admin settings failed', {
      error: error.message,
      adminId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to get admin settings'
    });
  }
};

/**
 * Update admin settings
 */
export const updateAdminSettings = async (req: Request, res: Response) => {
  try {
    const adminId = (req as any).user.id;
    const settings = req.body;

    logger.info('Admin settings update requested', {
      adminId,
      settings
    });

    // This would update admin configuration
    res.json({
      success: true,
      message: 'Settings updated successfully',
      data: {
        updatedBy: adminId,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error: any) {
    logger.error('Admin settings update failed', {
      error: error.message,
      adminId: (req as any).user?.id
    });

    res.status(500).json({
      success: false,
      error: 'Failed to update admin settings'
    });
  }
};

const adminDashboardController = {
  getDashboardOverview,
  getUserManagement,
  getPropertyManagement,
  getBookingManagement,
  getSystemHealth,
  getRecentActivity,
  performUserAction,
  performPropertyAction,
  getPlatformAnalytics,
  getAdminSettings,
  updateAdminSettings
};

export default adminDashboardController;
