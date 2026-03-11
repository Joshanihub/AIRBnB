/**
 * Role Management Controller
 * Handles role assignments, permissions, and user management for admins
 */

import { Response } from 'express';
import prisma from '../config/db.js';
import { 
  getUserPermissionInfo, 
  clearPermissionCache 
} from '../middleware/permissions.middleware.js';
import { AuthenticatedRequest } from '../middleware/rbac.middleware.js';
import { Role, Permission } from '@prisma/client';
import logger from '../utils/logger.js';

/**
 * Get all roles with their permissions
 */
export async function getAllRoles(req: AuthenticatedRequest, res: Response) {
  try {
    const roles = await prisma.roleDefinition.findMany({
      include: {
        role_permissions: {
          include: {
            permission: true
          }
        },
        user_roles: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
                name: true
              }
            }
          }
        }
      }
    });

    const formattedRoles = roles.map(role => ({
      id: role.id,
      name: role.name,
      description: role.description,
      permissions: role.role_permissions.map(rp => rp.permission),
      userCount: role.user_roles.length,
      users: role.user_roles.map(ur => ur.user),
      created_at: role.created_at,
      updated_at: role.updated_at
    }));

    res.json({
      success: true,
      data: formattedRoles
    });
  } catch (error) {
    logger.error('Failed to get roles:', error);
    res.status(500).json({
      success: false,
      error: 'internal_error',
      message: 'Failed to retrieve roles'
    });
  }
}

/**
 * Get all permissions
 */
export async function getAllPermissions(req: AuthenticatedRequest, res: Response) {
  try {
    const permissions = await prisma.permissionDefinition.findMany({
      orderBy: { name: 'asc' }
    });

    res.json({
      success: true,
      data: permissions
    });
  } catch (error) {
    logger.error('Failed to get permissions:', error);
    res.status(500).json({
      success: false,
      error: 'internal_error',
      message: 'Failed to retrieve permissions'
    });
  }
}

/**
 * Get user roles and permissions
 */
export async function getUserRoles(req: AuthenticatedRequest, res: Response) {
  try {
    const { userId } = req.params;
    
    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        is_active: true,
        createdAt: true
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'not_found',
        message: 'User not found'
      });
    }

    const permissionInfo = await getUserPermissionInfo(parseInt(userId));

    res.json({
      success: true,
      data: {
        user,
        ...permissionInfo
      }
    });
  } catch (error) {
    logger.error('Failed to get user roles:', error);
    res.status(500).json({
      success: false,
      error: 'internal_error',
      message: 'Failed to retrieve user roles'
    });
  }
}

/**
 * Assign role to user
 */
export async function assignRole(req: AuthenticatedRequest, res: Response) {
  try {
    const { userId } = req.params;
    const { roleName } = req.body;
    const actorId = req.user!.id;

    if (!roleName || !Object.values(Role).includes(roleName)) {
      return res.status(400).json({
        success: false,
        error: 'invalid_role',
        message: 'Invalid role name'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'not_found',
        message: 'User not found'
      });
    }

    const role = await prisma.roleDefinition.findUnique({
      where: { name: roleName as Role }
    });

    if (!role) {
      return res.status(404).json({
        success: false,
        error: 'not_found',
        message: 'Role not found'
      });
    }

    // Check if user already has this role
    const existingAssignment = await prisma.userRole.findUnique({
      where: {
        user_id_role_id: {
          user_id: parseInt(userId),
          role_id: role.id
        }
      }
    });

    if (existingAssignment) {
      return res.status(409).json({
        success: false,
        error: 'already_assigned',
        message: 'User already has this role'
      });
    }

    // Assign the role
    await prisma.userRole.create({
      data: {
        user_id: parseInt(userId),
        role_id: role.id,
        assigned_by: actorId
      }
    });

    // Clear permission cache for this user
    clearPermissionCache(parseInt(userId));

    // Log the action
    await prisma.auditLog.create({
      data: {
        user_id: actorId,
        action: 'ROLE_ASSIGNED',
        entity: 'USER_ROLE',
        entity_id: parseInt(userId),
        new_values: {
          role: roleName,
          assigned_to: user.email,
          assigned_by: req.user!.email
        },
        ip_address: req.ip,
        user_agent: req.get('User-Agent')
      }
    });

    // Get updated permission info
    const permissionInfo = await getUserPermissionInfo(parseInt(userId));

    res.json({
      success: true,
      message: `Role ${roleName} assigned to ${user.email}`,
      data: permissionInfo
    });
  } catch (error) {
    logger.error('Failed to assign role:', error);
    res.status(500).json({
      success: false,
      error: 'internal_error',
      message: 'Failed to assign role'
    });
  }
}

/**
 * Remove role from user
 */
export async function removeRole(req: AuthenticatedRequest, res: Response) {
  try {
    const { userId, roleName } = req.params;
    const actorId = req.user!.id;

    if (!roleName || !Object.values(Role).includes(roleName as Role)) {
      return res.status(400).json({
        success: false,
        error: 'invalid_role',
        message: 'Invalid role name'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: parseInt(userId) }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'not_found',
        message: 'User not found'
      });
    }

    const role = await prisma.roleDefinition.findUnique({
      where: { name: roleName as Role }
    });

    if (!role) {
      return res.status(404).json({
        success: false,
        error: 'not_found',
        message: 'Role not found'
      });
    }

    // Remove the role
    const deleted = await prisma.userRole.deleteMany({
      where: {
        user_id: parseInt(userId),
        role_id: role.id
      }
    });

    if (deleted.count === 0) {
      return res.status(404).json({
        success: false,
        error: 'not_assigned',
        message: 'User does not have this role'
      });
    }

    // Clear permission cache for this user
    clearPermissionCache(parseInt(userId));

    // Log the action
    await prisma.auditLog.create({
      data: {
        user_id: actorId,
        action: 'ROLE_REMOVED',
        entity: 'USER_ROLE',
        entity_id: parseInt(userId),
        new_values: {
          role: roleName,
          removed_from: user.email,
          removed_by: req.user!.email
        },
        ip_address: req.ip,
        user_agent: req.get('User-Agent')
      }
    });

    // Get updated permission info
    const permissionInfo = await getUserPermissionInfo(parseInt(userId));

    res.json({
      success: true,
      message: `Role ${roleName} removed from ${user.email}`,
      data: permissionInfo
    });
  } catch (error) {
    logger.error('Failed to remove role:', error);
    res.status(500).json({
      success: false,
      error: 'internal_error',
      message: 'Failed to remove role'
    });
  }
}

/**
 * Create listing on behalf of host (admin impersonation)
 */
export async function createListingAsHost(req: AuthenticatedRequest, res: Response) {
  try {
    const { hostId } = req.params;
    const listingData = req.body;
    const actorId = req.user!.id;

    // Verify target user exists and is a host
    const targetUser = await prisma.user.findUnique({
      where: { id: parseInt(hostId) },
      include: {
        user_roles: {
          include: { role: true }
        }
      }
    });

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        error: 'not_found',
        message: 'Target user not found'
      });
    }

    const isHost = targetUser.user_roles.some(ur => ur.role.name === Role.HOST);
    if (!isHost) {
      return res.status(403).json({
        success: false,
        error: 'not_host',
        message: 'Target user is not a host'
      });
    }

    // Create the listing
    const listing = await prisma.room.create({
      data: {
        ...listingData,
        user_id: parseInt(hostId), // Set ownership to target host
        created_by: actorId // Track who actually created it
      }
    });

    // Log the impersonation action
    await prisma.auditLog.create({
      data: {
        user_id: actorId,
        action: 'IMPERSONATION_CREATE_LISTING',
        entity: 'ROOM',
        entity_id: listing.id,
        new_values: {
          listing_id: listing.id,
          created_on_behalf_of: targetUser.email,
          created_by: req.user!.email,
          listing_data: listingData
        },
        ip_address: req.ip,
        user_agent: req.get('User-Agent')
      }
    });

    res.status(201).json({
      success: true,
      message: `Listing created on behalf of ${targetUser.email}`,
      data: listing
    });
  } catch (error) {
    logger.error('Failed to create listing as host:', error);
    res.status(500).json({
      success: false,
      error: 'internal_error',
      message: 'Failed to create listing'
    });
  }
}

/**
 * Get role assignment history
 */
export async function getRoleHistory(req: AuthenticatedRequest, res: Response) {
  try {
    const { userId } = req.params;

    const auditLogs = await prisma.auditLog.findMany({
      where: {
        entity: 'USER_ROLE',
        entity_id: parseInt(userId)
      },
      include: {
        users: {
          select: {
            email: true,
            name: true
          }
        }
      },
      orderBy: { created_at: 'desc' },
      take: 50
    });

    res.json({
      success: true,
      data: auditLogs
    });
  } catch (error) {
    logger.error('Failed to get role history:', error);
    res.status(500).json({
      success: false,
      error: 'internal_error',
      message: 'Failed to retrieve role history'
    });
  }
}
