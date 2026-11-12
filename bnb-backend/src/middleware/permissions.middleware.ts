import { Request, Response, NextFunction } from 'express';
import { prisma } from '../services/prisma.service.js';
import { Role } from '../generated/prisma/index.js';
import logger from '../utils/logger.js';

// Simple permission cache
const permissionCache = new Map<string, { role: Role; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Get user role from database with caching
 */
export async function getUserRole(userId: string, bustCache = false): Promise<Role | null> {
  const now = Date.now();
  const cached = permissionCache.get(userId);

  if (!bustCache && cached && now - cached.timestamp < CACHE_TTL) {
    return cached.role;
  }

  try {
    const user = await prisma.users.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (user) {
      permissionCache.set(userId, { role: user.role, timestamp: now });
      return user.role;
    }

    return null;
  } catch (error) {
    logger.error('Failed to fetch user role', { userId, error });
    return null;
  }
}

/**
 * Check if user has any of the specified roles
 */
export async function hasAnyRole(userId: string, roles: Role[]): Promise<boolean> {
  const userRole = await getUserRole(userId);
  return userRole ? roles.includes(userRole) : false;
}

/**
 * Middleware: Require user to have any of the specified roles
 */
export function requireAnyRole(roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user?.id) {
      return res.status(401).json({
        success: false,
        error: 'unauthenticated',
        message: 'Authentication required'
      });
    }

    // Check if user's role is in the allowed list
    const hasRequiredRole = roles.includes(user.role);

    if (!hasRequiredRole) {
      return res.status(403).json({
        success: false,
        error: 'forbidden',
        message: `Access denied. Required role: ${roles.join(' or ')}`,
        required_roles: roles,
      });
    }

    next();
  };
}

/**
 * Middleware: Require user to have all specified roles
 * Note: With single role per user, this checks if the user has the highest required role
 */
export function requireAllRoles(roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user?.id) {
      return res.status(401).json({
        success: false,
        error: 'unauthenticated',
        message: 'Authentication required'
      });
    }

    // With single role per user, check if they have at least one of the required roles
    const hasRequiredRole = roles.includes(user.role);

    if (!hasRequiredRole) {
      return res.status(403).json({
        success: false,
        error: 'forbidden',
        message: `Access denied. Required roles: ${roles.join(', ')}`,
        required_roles: roles,
      });
    }

    next();
  };
}

/**
 * Clear role cache for a user (e.g., after role change)
 */
export function clearPermissionCache(userId: string): void {
  permissionCache.delete(userId);
}

/**
 * Get user's role information
 */
export async function getUserPermissionInfo(userId: string) {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: {
      role: true,
      is_active: true,
    },
  });

  if (!user) {
    return {
      roles: [],
      permissions: [],
      hasAdminAccess: false,
    };
  }

  const hasAdminAccess = (['ADMIN', 'SUPER_ADMIN'] as const).includes(user.role as any);

  return {
    roles: [{ name: user.role }],
    permissions: [], // Can be enhanced with granular permissions later
    hasAdminAccess,
    is_active: user.is_active,
  };
}

// Helper functions for backward compatibility
export const getUserPermissions = async (userId: string): Promise<Set<string>> => {
  // Simplified - return empty set for now, can be enhanced with granular permissions
  return new Set<string>();
};

export const hasPermission = async (userId: string, permission: string): Promise<boolean> => {
  // Check if user has admin access as fallback
  const role = await getUserRole(userId);
  return role === Role.ADMIN || role === Role.SUPER_ADMIN;
};

export const getUserRoles = async (userId: string): Promise<Set<Role>> => {
  const role = await getUserRole(userId);
  return role ? new Set([role]) : new Set();
};

export const hasAllRoles = async (userId: string, roles: Role[]): Promise<boolean> => {
  const userRole = await getUserRole(userId);
  return userRole ? roles.includes(userRole) : false;
};

/**
 * Middleware: Require specific permission (simplified version)
 */
export function requirePermission(permission: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user?.id) {
      return res.status(401).json({
        success: false,
        error: 'unauthenticated',
        message: 'Authentication required'
      });
    }

    // For now, only admins have all permissions
    const hasAdminFallback = [Role.ADMIN, Role.SUPER_ADMIN].includes(user.role);

    if (!hasAdminFallback) {
      return res.status(403).json({
        success: false,
        error: 'forbidden',
        message: `Insufficient permissions. Required: ${permission}`,
        required_permission: permission,
      });
    }

    next();
  };
}
