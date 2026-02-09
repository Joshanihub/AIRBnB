/**
 * Properties API Routes
 * Public search and CRUD operations with RBAC
 */

import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { PropertyService } from '../../services/property.service.js';
import { requireAuth, requireHost, requireSuperAdmin, AuthenticatedRequest } from '../../middleware/enhanced-rbac.middleware.js';
import { validateRequest } from '../../middleware/validation.middleware.js';
import {
  CreatePropertySchema,
  UpdatePropertySchema,
  PropertySearchSchema,
  UpdatePropertyStatusSchema,
  AdminFeaturePropertySchema,
  AdminRejectHostSchema
} from '../../validation/schemas.js';
import { Role } from '@prisma/client';

const prisma = new PrismaClient();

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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const result = await propertyService.searchRooms(req.query);

      res.json({
        success: true,
        data: result.rooms,
        pagination: result.pagination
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = req.user?.id?.toString();
      const property = await propertyService.getRoom(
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({
          success: false,
          error: 'MISSING_DATES',
          message: 'startDate and endDate are required'
        });
      }

      const availability = await propertyService.getRoomAvailability(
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const property = await propertyService.createRoom(
        req.user!.id.toString(),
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      // Get host ID from user
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id }
      });

      if (!user || user.role !== 'HOST') {
        return res.status(403).json({
          success: false,
          error: 'HOST_NOT_FOUND',
          message: 'Host profile not found'
        });
      }

      const { page, limit } = req.query;

      const result = await propertyService.getHostRooms(user.id.toString(), {
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined
      });

      res.json({
        success: true,
        data: result.rooms,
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      // TODO: Implement updateRoom method in PropertyService
      res.status(501).json({
        success: false,
        message: 'Property update not yet implemented'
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      // TODO: Implement deleteRoom method in PropertyService
      res.status(501).json({
        success: false,
        message: 'Property deletion not yet implemented'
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { notes } = req.body;

      // TODO: Implement approveProperty method in PropertyService
      res.status(501).json({
        success: false,
        message: 'Property approval not yet implemented'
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      // TODO: Implement rejectProperty method in PropertyService
      res.status(501).json({
        success: false,
        message: 'Property rejection not yet implemented'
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { reason } = req.body;

      if (!reason) {
        return res.status(400).json({
          success: false,
          error: 'REASON_REQUIRED',
          message: 'Suspension reason is required'
        });
      }

      // TODO: Implement suspendProperty method in PropertyService
      res.status(501).json({
        success: false,
        message: 'Property suspension not yet implemented'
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
  async (req: AuthenticatedRequest, res, next) => {
    try {
      const { featured, duration } = req.body;

      // TODO: Implement featureProperty method in PropertyService
      res.status(501).json({
        success: false,
        message: 'Property featuring not yet implemented'
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
