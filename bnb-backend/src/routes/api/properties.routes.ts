/**
 * Properties API Routes
 * Public search and CRUD operations with RBAC
 */

import { Router } from 'express';
import { PropertyService } from '../../services/property.service';
import { requireAuth } from '../../middleware/auth.middleware';
import { requireRole, requireHost, requireSuperAdmin } from '../../middleware/strict-role.middleware';
import { validateRequest } from '../../middleware/validation.middleware';
import {
  CreatePropertySchema,
  UpdatePropertySchema,
  PropertySearchSchema,
  UpdatePropertyStatusSchema,
  AdminFeaturePropertySchema,
  AdminRejectHostSchema
} from '../../validation/schemas';
import { UserRole, PropertyStatus } from '@prisma/client';

const router = Router();
const propertyService = new PropertyService();

/**
 * @route   GET /api/properties/search
 * @desc    Search properties (public)
 * @access  Public
 */
router.get(
  '/search',
  validateRequest(PropertySearchSchema, 'query'),
  async (req, res, next) => {
    try {
      const result = await propertyService.searchProperties(req.query);

      res.json({
        success: true,
        data: result.properties,
        pagination: result.pagination,
        filters: result.filters
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/properties/:identifier
 * @desc    Get property details by ID or slug (public for published)
 * @access  Public / Authenticated (for draft/pending)
 */
router.get(
  '/:identifier',
  async (req, res, next) => {
    try {
      const userId = req.user?.id;
      const property = await propertyService.getProperty(
        req.params.identifier,
        userId
      );

      res.json({
        success: true,
        data: property
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/properties/:id/availability
 * @desc    Get property availability for date range
 * @access  Public
 */
router.get(
  '/:id/availability',
  async (req, res, next) => {
    try {
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({
          success: false,
          error: 'MISSING_DATES',
          message: 'startDate and endDate are required'
        });
      }

      const availability = await propertyService.getAvailability(
        req.params.id,
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.json({
        success: true,
        data: availability
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/properties
 * @desc    Create a new property
 * @access  HOST only
 */
router.post(
  '/',
  requireAuth,
  requireHost,
  validateRequest(CreatePropertySchema),
  async (req, res, next) => {
    try {
      const property = await propertyService.createProperty(
        req.user!.id,
        req.body
      );

      res.status(201).json({
        success: true,
        data: property,
        message: 'Property created and submitted for review'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/properties/host/my-properties
 * @desc    Get host's properties
 * @access  HOST only
 */
router.get(
  '/host/my-properties',
  requireAuth,
  requireHost,
  async (req, res, next) => {
    try {
      // Get host ID from user
      const host = await prisma.host.findUnique({
        where: { userId: req.user!.id }
      });

      if (!host) {
        return res.status(404).json({
          success: false,
          error: 'HOST_NOT_FOUND',
          message: 'Host profile not found'
        });
      }

      const { status, page, limit } = req.query;

      const result = await propertyService.getHostProperties(host.id, {
        status: status as PropertyStatus,
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined
      });

      res.json({
        success: true,
        data: result.properties,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   PATCH /api/properties/:id
 * @desc    Update property
 * @access  HOST (owner)
 */
router.patch(
  '/:id',
  requireAuth,
  requireHost,
  validateRequest(UpdatePropertySchema),
  async (req, res, next) => {
    try {
      const property = await propertyService.updateProperty(
        req.params.id,
        req.user!.id,
        req.body
      );

      res.json({
        success: true,
        data: property,
        message: 'Property updated successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   DELETE /api/properties/:id
 * @desc    Delete (archive) property
 * @access  HOST (owner)
 */
router.delete(
  '/:id',
  requireAuth,
  requireHost,
  async (req, res, next) => {
    try {
      const property = await propertyService.deleteProperty(
        req.params.id,
        req.user!.id
      );

      res.json({
        success: true,
        data: property,
        message: 'Property archived successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/properties/:id/approve
 * @desc    Approve property (admin only)
 * @access  SUPER_ADMIN
 */
router.post(
  '/:id/approve',
  requireAuth,
  requireSuperAdmin,
  async (req, res, next) => {
    try {
      const { notes } = req.body;

      const property = await propertyService.approveProperty(
        req.params.id,
        req.user!.id,
        notes
      );

      res.json({
        success: true,
        data: property,
        message: 'Property approved and published'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/properties/:id/reject
 * @desc    Reject property (admin only)
 * @access  SUPER_ADMIN
 */
router.post(
  '/:id/reject',
  requireAuth,
  requireSuperAdmin,
  validateRequest(AdminRejectHostSchema),
  async (req, res, next) => {
    try {
      const property = await propertyService.rejectProperty(
        req.params.id,
        req.user!.id,
        req.body.reason
      );

      res.json({
        success: true,
        data: property,
        message: 'Property rejected'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/properties/:id/suspend
 * @desc    Suspend property (admin only)
 * @access  SUPER_ADMIN
 */
router.post(
  '/:id/suspend',
  requireAuth,
  requireSuperAdmin,
  async (req, res, next) => {
    try {
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({
          success: false,
          error: 'REASON_REQUIRED',
          message: 'Suspension reason is required'
        });
      }

      const property = await propertyService.suspendProperty(
        req.params.id,
        req.user!.id,
        reason
      );

      res.json({
        success: true,
        data: property,
        message: 'Property suspended'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/properties/:id/feature
 * @desc    Feature/unfeature property (admin only)
 * @access  SUPER_ADMIN
 */
router.post(
  '/:id/feature',
  requireAuth,
  requireSuperAdmin,
  validateRequest(AdminFeaturePropertySchema),
  async (req, res, next) => {
    try {
      const { featured, duration } = req.body;

      const property = await propertyService.featureProperty(
        req.params.id,
        req.user!.id,
        featured,
        duration
      );

      res.json({
        success: true,
        data: property,
        message: featured ? 'Property featured' : 'Property unfeatured'
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
