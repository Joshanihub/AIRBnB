/**
 * Admin Management Routes
 * Super Admin endpoints for comprehensive system management
 */

import { Router } from 'express';
import {
  getDashboardStats,
  getRecentActivity,
  getAllUsers,
  getAllProperties,
  updateUser,
  updateProperty,
  verifyToken,
  getAllClients,
  getClientDetail,
  createClient
} from '../controllers/admin.controller.js';
import { requireSuperAdmin } from '../middleware/super-admin.middleware.js';
import { requirePermission } from '../middleware/permissions.middleware.js';
import { Permission } from '@prisma/client';

const router = Router();

/**
 * @route   GET /api/v1/admin/stats
 * @desc    Get comprehensive dashboard statistics
 * @access  Super Admin
 */
router.get('/stats', requireSuperAdmin, getDashboardStats);

/**
 * @route   GET /api/v1/admin/activity
 * @desc    Get recent admin activity
 * @access  Super Admin
 */
router.get('/activity', requireSuperAdmin, getRecentActivity);

/**
 * @route   GET /api/v1/admin/users
 * @desc    Get all users with pagination and filtering
 * @access  Super Admin
 */
router.get('/users', requireSuperAdmin, getAllUsers);

/**
 * @route   PUT /api/v1/admin/users/:id
 * @desc    Update user status or role
 * @access  Super Admin
 */
router.put('/users/:id', requireSuperAdmin, updateUser);

/**
 * @route   GET /api/v1/admin/properties
 * @desc    Get all properties with pagination and filtering
 * @access  Super Admin
 */
router.get('/properties', requireSuperAdmin, getAllProperties);

/**
 * @route   PUT /api/v1/admin/properties/:id
 * @desc    Update property status
 * @access  Super Admin
 */
router.put('/properties/:id', requireSuperAdmin, updateProperty);

/**
 * @route   GET /api/v1/admin/verify-token
 * @desc    Verify admin token
 * @access  Super Admin
 */
router.get('/verify-token', requireSuperAdmin, verifyToken);

/**
 * @route   GET /api/v1/admin/clients
 * @desc    Get all clients (users with role=CLIENT) with pagination and filtering
 * @access  Super Admin
 */
router.get('/clients', requireSuperAdmin, getAllClients);

/**
 * @route   GET /api/v1/admin/clients/:id
 * @desc    Get specific client details
 * @access  Super Admin
 */
router.get('/clients/:id', requireSuperAdmin, getClientDetail);

/**
 * @route   POST /api/v1/admin/clients
 * @desc    Create a new client
 * @access  Super Admin
 */
router.post('/clients', requireSuperAdmin, createClient);

// ===== ROLE MANAGEMENT ENDPOINTS =====

/**
 * @route   GET /api/v1/admin/roles
 * @desc    Get all roles with permissions and user counts
 * @access  Super Admin
 */
router.get('/roles', requireSuperAdmin, requirePermission(Permission.users_view_any), async (req, res) => {
  const { getAllRoles } = await import('../controllers/role-management.controller.js');
  return getAllRoles(req, res);
});

/**
 * @route   GET /api/v1/admin/permissions
 * @desc    Get all available permissions
 * @access  Super Admin
 */
router.get('/permissions', requireSuperAdmin, requirePermission(Permission.users_view_any), async (req, res) => {
  const { getAllPermissions } = await import('../controllers/role-management.controller.js');
  return getAllPermissions(req, res);
});

/**
 * @route   GET /api/v1/admin/users/:userId/roles
 * @desc    Get user's roles and permissions
 * @access  Super Admin
 */
router.get('/users/:userId/roles', requireSuperAdmin, requirePermission(Permission.users_view_any), async (req, res) => {
  const { getUserRoles } = await import('../controllers/role-management.controller.js');
  return getUserRoles(req, res);
});

/**
 * @route   POST /api/v1/admin/users/:userId/roles
 * @desc    Assign role to user
 * @access  Super Admin
 */
router.post('/users/:userId/roles', requireSuperAdmin, requirePermission(Permission.users_assign_role), async (req, res) => {
  const { assignRole } = await import('../controllers/role-management.controller.js');
  return assignRole(req, res);
});

/**
 * @route   DELETE /api/v1/admin/users/:userId/roles/:roleName
 * @desc    Remove role from user
 * @access  Super Admin
 */
router.delete('/users/:userId/roles/:roleName', requireSuperAdmin, requirePermission(Permission.users_assign_role), async (req, res) => {
  const { removeRole } = await import('../controllers/role-management.controller.js');
  return removeRole(req, res);
});

/**
 * @route   POST /api/v1/admin/users/:hostId/listings
 * @desc    Create listing on behalf of host (impersonation)
 * @access  Super Admin
 */
router.post('/users/:hostId/listings', requireSuperAdmin, requirePermission(Permission.users_impersonate), async (req, res) => {
  const { createListingAsHost } = await import('../controllers/role-management.controller.js');
  return createListingAsHost(req, res);
});

/**
 * @route   GET /api/v1/admin/users/:userId/role-history
 * @desc    Get role assignment history for user
 * @access  Super Admin
 */
router.get('/users/:userId/role-history', requireSuperAdmin, requirePermission(Permission.audit_view), async (req, res) => {
  const { getRoleHistory } = await import('../controllers/role-management.controller.js');
  return getRoleHistory(req, res);
});

/**
 * @route   GET /api/v1/admin/services
 * @desc    Get all services
 * @access  Public
 */
router.get('/services', (req, res) => {
  res.json([
    { id: 1, name: 'WiFi', icon: 'wifi', description: 'High-speed internet access' },
    { id: 2, name: 'Parking', icon: 'car', description: 'Free parking available' },
    { id: 3, name: 'Pool', icon: 'waves', description: 'Swimming pool access' },
    { id: 4, name: 'Gym', icon: 'dumbbell', description: 'Fitness center' },
    { id: 5, name: 'Kitchen', icon: 'utensils', description: 'Full kitchen access' },
    { id: 6, name: 'AC', icon: 'wind', description: 'Air conditioning' }
  ]);
});

/**
 * @route   GET /api/v1/admin/featured-content
 * @desc    Get featured content for homepage
 * @access  Public
 */
router.get('/featured-content', (req, res) => {
  res.json({
    featured: [
      {
        id: 1,
        title: 'Luxury Beach Villa',
        description: 'Stunning ocean views with private beach access',
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
        price: 250,
        rating: 4.8,
        location: 'Malibu, California'
      },
      {
        id: 2,
        title: 'Mountain Retreat',
        description: 'Cozy cabin with breathtaking mountain views',
        image: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800',
        price: 180,
        rating: 4.9,
        location: 'Aspen, Colorado'
      }
    ],
    categories: [
      { id: 1, name: 'Beach', icon: 'umbrella' },
      { id: 2, name: 'Mountain', icon: 'mountain' },
      { id: 3, name: 'City', icon: 'building' },
      { id: 4, name: 'Countryside', icon: 'trees' }
    ]
  });
});

/**
 * @route   GET /api/v1/admin/outcome-categories
 * @desc    Get outcome-based categories for search
 * @access  Public
 */
router.get('/outcome-categories', (req, res) => {
  res.json([
    {
      id: 1,
      name: 'Romantic Getaway',
      description: 'Perfect for couples',
      icon: 'heart',
      filters: { romantic: true }
    },
    {
      id: 2,
      name: 'Family Fun',
      description: 'Great for kids and families',
      icon: 'users',
      filters: { family_friendly: true }
    },
    {
      id: 3,
      name: 'Work from Paradise',
      description: 'High-speed WiFi and workspace',
      icon: 'laptop',
      filters: { workspace: true, high_speed_wifi: true }
    },
    {
      id: 4,
      name: 'Adventure Seeker',
      description: 'Outdoor activities nearby',
      icon: 'compass',
      filters: { outdoor_activities: true }
    },
    {
      id: 5,
      name: 'Wellness Retreat',
      description: 'Spa and relaxation focused',
      icon: 'spa',
      filters: { spa: true, wellness: true }
    }
  ]);
});

export default router;
