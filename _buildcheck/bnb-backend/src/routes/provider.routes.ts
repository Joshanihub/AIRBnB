import { Router } from 'express';
import { ProviderService } from '../services/provider.service.js';
import { authenticate as authMiddleware } from '../middleware/auth.middleware.js';
import { roleMiddleware } from '../middleware/role.middleware.js';
import { rateLimit } from 'express-rate-limit';
import logger from '../utils/logger.js';

const router = Router();
const providerService = new ProviderService();

// Rate limiting
const providerRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per windowMs
  message: 'Too many requests, please try again later.'
});

/**
 * @route POST /api/provider/onboarding
 * @desc Initiate provider onboarding
 * @access Private
 */
router.post('/onboarding',
  authMiddleware,
  roleMiddleware(['CLIENT']),
  providerRateLimit,
  async (req: any, res: any) => {
    try {
      const userId = req.user.id;
      const onboardingData = {
        userId,
        ...req.body
      };

      const result = await providerService.initiateProviderOnboarding(userId, onboardingData);
      
      res.json({
        success: true,
        message: 'Provider onboarding initiated successfully',
        data: result
      });
    } catch (error: any) {
      logger.error('Provider onboarding error', { error: error.message });
      res.status(500).json({
        success: false,
        error: 'Onboarding failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/provider/dashboard
 * @desc Get provider dashboard data
 * @access Private (Provider only)
 */
router.get('/dashboard',
  authMiddleware,
  roleMiddleware(['PROVIDER']),
  async (req: any, res: any) => {
    try {
      const providerId = req.user.id;
      const dashboard = await providerService.getProviderDashboard(providerId);
      
      res.json({
        success: true,
        data: dashboard
      });
    } catch (error: any) {
      logger.error('Provider dashboard error', { error: error.message });
      res.status(500).json({
        success: false,
        error: 'Dashboard fetch failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
);

/**
 * @route POST /api/provider/services
 * @desc Create a new service
 * @access Private (Provider only)
 */
router.post('/services',
  authMiddleware,
  roleMiddleware(['PROVIDER']),
  providerRateLimit,
  async (req: any, res: any) => {
    try {
      const providerId = req.user.id;
      const serviceData = {
        providerId,
        ...req.body
      };

      const service = await providerService.createService(serviceData);
      
      res.json({
        success: true,
        message: 'Service created successfully and pending approval',
        data: service
      });
    } catch (error: any) {
      logger.error('Service creation error', { error: error.message });
      res.status(500).json({
        success: false,
        error: 'Service creation failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/provider/services
 * @desc Get provider's services
 * @access Private (Provider only)
 */
router.get('/services',
  authMiddleware,
  roleMiddleware(['PROVIDER']),
  async (req: any, res: any) => {
    try {
      const providerId = req.user.id;
      const { status } = req.query;
      
      const services = await providerService.getProviderServices(providerId, status as string);
      
      res.json({
        success: true,
        data: services
      });
    } catch (error: any) {
      logger.error('Get provider services error', { error: error.message });
      res.status(500).json({
        success: false,
        error: 'Services fetch failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
);

/**
 * @route GET /api/provider/categories
 * @desc Get service categories
 * @access Public
 */
router.get('/categories',
  async (req: any, res: any) => {
    try {
      const categories = await providerService.getServiceCategories();
      
      res.json({
        success: true,
        data: categories
      });
    } catch (error: any) {
      logger.error('Get categories error', { error: error.message });
      res.status(500).json({
        success: false,
        error: 'Categories fetch failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
);

/**
 * @route PUT /api/admin/providers/:id/approve
 * @desc Approve provider application
 * @access Private (Super Admin only)
 */
router.put('/admin/providers/:id/approve',
  authMiddleware,
  roleMiddleware(['SUPER_ADMIN']),
  async (req: any, res: any) => {
    try {
      const providerId = parseInt(req.params.id);
      const approvedBy = req.user.id;
      
      const provider = await providerService.approveProvider(providerId, approvedBy);
      
      res.json({
        success: true,
        message: 'Provider approved successfully',
        data: provider
      });
    } catch (error: any) {
      logger.error('Provider approval error', { error: error.message });
      res.status(500).json({
        success: false,
        error: 'Provider approval failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
);

/**
 * @route PUT /api/admin/providers/:id/reject
 * @desc Reject provider application
 * @access Private (Super Admin only)
 */
router.put('/admin/providers/:id/reject',
  authMiddleware,
  roleMiddleware(['SUPER_ADMIN']),
  async (req: any, res: any) => {
    try {
      const providerId = parseInt(req.params.id);
      const approvedBy = req.user.id;
      const { reason } = req.body;
      
      if (!reason) {
        return res.status(400).json({
          success: false,
          error: 'Rejection reason is required'
        });
      }
      
      const provider = await providerService.rejectProvider(providerId, approvedBy, reason);
      
      res.json({
        success: true,
        message: 'Provider rejected successfully',
        data: provider
      });
    } catch (error: any) {
      logger.error('Provider rejection error', { error: error.message });
      res.status(500).json({
        success: false,
        error: 'Provider rejection failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
);

/**
 * @route PUT /api/admin/services/:id/approve
 * @desc Approve service
 * @access Private (Super Admin only)
 */
router.put('/admin/services/:id/approve',
  authMiddleware,
  roleMiddleware(['SUPER_ADMIN']),
  async (req: any, res: any) => {
    try {
      const serviceId = parseInt(req.params.id);
      const approvedBy = req.user.id;
      
      const service = await providerService.approveService(serviceId, approvedBy);
      
      res.json({
        success: true,
        message: 'Service approved successfully',
        data: service
      });
    } catch (error: any) {
      logger.error('Service approval error', { error: error.message });
      res.status(500).json({
        success: false,
        error: 'Service approval failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
);

/**
 * @route PUT /api/admin/services/:id/reject
 * @desc Reject service
 * @access Private (Super Admin only)
 */
router.put('/admin/services/:id/reject',
  authMiddleware,
  roleMiddleware(['SUPER_ADMIN']),
  async (req: any, res: any) => {
    try {
      const serviceId = parseInt(req.params.id);
      const approvedBy = req.user.id;
      const { reason } = req.body;
      
      if (!reason) {
        return res.status(400).json({
          success: false,
          error: 'Rejection reason is required'
        });
      }
      
      const service = await providerService.rejectService(serviceId, approvedBy, reason);
      
      res.json({
        success: true,
        message: 'Service rejected successfully',
        data: service
      });
    } catch (error: any) {
      logger.error('Service rejection error', { error: error.message });
      res.status(500).json({
        success: false,
        error: 'Service rejection failed',
        message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
      });
    }
  }
);

export default router;
