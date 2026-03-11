/**
 * Permission-based middleware system
 * Replaces ad-hoc role checks with granular permission system
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db.js';
import { Permission, Role } from '@prisma/client';
import logger from '../utils/logger.js';

// Permission cache for performance
const permissionCache = new Map<number, { permissions: Set<Permission>; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get all permissions for a user (with caching)
 */
export async function getUserPermissions(userId: number): Promise<Set<Permission>> {
  const now = Date.now();
  const cached = permissionCache.get(userId);
  
  if (cached && (now - cached.timestamp) < CACHE_TTL) {
    return cached.permissions;
  }

  try {
    const userRoles = await prisma.userRole.findMany({
      where: { user_id: userId },
      include: {
        role: {
          include: {
            role_permissions: {
              include: {
                permission: true
              }
            }
          }
        }
      }
    });

    const permissions = new Set<Permission>();
    
    for (const userRole of userRoles) {
      for (const rolePermission of userRole.role.role_permissions) {
        permissions.add(rolePermission.permission.name);
      }
    }

    // Store in cache
    permissionCache.set(userId, { permissions, timestamp: now });
    return permissions;
  } catch (error) {
    logger.error('Failed to fetch user permissions', { userId, error });
    return new Set();
  }
}

/**
 * Check if user has specific permission
 */
export async function hasPermission(userId: number, permission: Permission): Promise<boolean> {
  const permissions = await getUserPermissions(userId);
  return permissions.has(permission);
}

/**
 * Check if user has any of the specified roles
 */
export async function hasAnyRole(userId: number, roles: Role[]): Promise<boolean> {
  try {
    const userRoles = await prisma.userRole.findMany({
      where: { 
        user_id: userId,
        role: { name: { in: roles } }
      }
    });
    
    return userRoles.length > 0;
  } catch (error) {
    logger.error('Failed to check user roles', { userId, roles, error });
    return false;
  }
}

/**
 * Check if user has all of the specified roles
 */
export async function hasAllRoles(userId: number, roles: Role[]): Promise<boolean> {
  try {
    const userRoles = await prisma.userRole.findMany({
      where: { user_id: userId },
      include: { role: true }
    });
    
    const userRoleNames = userRoles.map(ur => ur.role.name);
    return roles.every(role => userRoleNames.includes(role));
  } catch (error) {
    logger.error('Failed to check user roles', { userId, roles, error });
    return false;
  }
}

/**
 * Middleware factory for requiring specific permission
 */
export function requirePermission(permission: Permission) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      
      if (!user || !user.id) {
        return res.status(401).json({ 
          success: false, 
          error: 'unauthenticated',
          message: 'Authentication required' 
        });
      }

      // Check permission
      const hasRequiredPermission = await hasPermission(user.id, permission);
      
      if (!hasRequiredPermission) {
        // Allow admin/superadmin fallback if enabled
        const allowAdminFallback = process.env.ALLOW_ADMIN_FALLBACK === 'true';
        if (allowAdminFallback) {
          const hasAdminRole = await hasAnyRole(user.id, [Role.ADMIN, Role.SUPER_ADMIN]);
          if (hasAdminRole) {
            logger.warn('Admin fallback used for permission check', { 
              userId: user.id, 
              permission,
              email: user.email 
            });
            return next();
          }
        }

        return res.status(403).json({ 
          success: false, 
          error: 'forbidden',
          message: `Insufficient permissions. Required: ${permission}`,
          required_permission: permission
        });
      }

      next();
    } catch (error) {
      logger.error('Permission middleware error', { permission, error });
      res.status(500).json({ 
        success: false, 
        error: 'internal_error',
        message: 'Permission check failed' 
      });
    }
  };
}

/**
 * Middleware factory for requiring any of specified roles
 */
export function requireAnyRole(roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      
      if (!user || !user.id) {
        return res.status(401).json({ 
          success: false, 
          error: 'unauthenticated',
          message: 'Authentication required' 
        });
      }

      const hasRequiredRole = await hasAnyRole(user.id, roles);
      
      if (!hasRequiredRole) {
        return res.status(403).json({ 
          success: false, 
          error: 'forbidden',
          message: `Insufficient role. Required one of: ${roles.join(', ')}`,
          required_roles: roles
        });
      }

      next();
    } catch (error) {
      logger.error('Role middleware error', { roles, error });
      res.status(500).json({ 
        success: false, 
        error: 'internal_error',
        message: 'Role check failed' 
      });
    }
  };
}

/**
 * Middleware factory for requiring all specified roles
 */
export function requireAllRoles(roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = (req as any).user;
      
      if (!user || !user.id) {
        return res.status(401).json({ 
          success: false, 
          error: 'unauthenticated',
          message: 'Authentication required' 
        });
      }

      const hasRequiredRoles = await hasAllRoles(user.id, roles);
      
      if (!hasRequiredRoles) {
        return res.status(403).json({ 
          success: false, 
          error: 'forbidden',
          message: `Insufficient roles. Required all of: ${roles.join(', ')}`,
          required_roles: roles
        });
      }

      next();
    } catch (error) {
      logger.error('Role middleware error', { roles, error });
      res.status(500).json({ 
        success: false, 
        error: 'internal_error',
        message: 'Role check failed' 
      });
    }
  };
}

/**
 * Clear permission cache for a user (useful after role changes)
 */
export function clearPermissionCache(userId: number): void {
  permissionCache.delete(userId);
}

/**
 * Get user's effective permissions with metadata
 */
export async function getUserPermissionInfo(userId: number) {
  try {
    const userRoles = await prisma.userRole.findMany({
      where: { user_id: userId },
      include: {
        role: {
          include: {
            role_permissions: {
              include: {
                permission: true
              }
            }
          }
        }
      }
    });

    const roles = userRoles.map(ur => ({
      name: ur.role.name,
      assignedAt: ur.assigned_at,
      assignedBy: ur.assigned_by
    }));

    const permissions = new Set<Permission>();
    const permissionDetails: Array<{ name: Permission; source: string }> = [];
    
    for (const userRole of userRoles) {
      for (const rolePermission of userRole.role.role_permissions) {
        if (!permissions.has(rolePermission.permission.name)) {
          permissions.add(rolePermission.permission.name);
          permissionDetails.push({
            name: rolePermission.permission.name,
            source: userRole.role.name
          });
        }
      }
    }

    return {
      roles,
      permissions: Array.from(permissions),
      permissionDetails,
      hasAdminAccess: roles.some(r => ['ADMIN', 'SUPER_ADMIN'].includes(r.name))
    };
  } catch (error) {
    logger.error('Failed to get user permission info', { userId, error });
    return {
      roles: [],
      permissions: [],
      permissionDetails: [],
      hasAdminAccess: false
    };
  }
}
