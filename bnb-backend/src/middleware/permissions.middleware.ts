import { Request, Response, NextFunction } from 'express';
import supabaseAdmin from '../config/supabase.js';
import { Permission, Role, normalizeRole } from '../types/supabase.js';
import logger from '../utils/logger.js';

const permissionCache = new Map<string, { permissions: Set<Permission>; timestamp: number }>();
const roleCache = new Map<string, { roles: Set<Role>; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000;

export async function getUserPermissions(userId: string, bustCache = false): Promise<Set<Permission>> {
  const now = Date.now();
  const cached = permissionCache.get(userId);

  if (!bustCache && cached && now - cached.timestamp < CACHE_TTL) {
    return cached.permissions;
  }

  try {
    const { data, error } = await supabaseAdmin.rpc('app_user_permissions', { target_user_id: userId });
    if (error) throw error;

    const permissions = new Set<Permission>((data || []).map((row: any) => row.permission_name || row.name));
    permissionCache.set(userId, { permissions, timestamp: now });
    return permissions;
  } catch (error) {
    logger.error('Failed to fetch user permissions', { userId, error });
    return new Set();
  }
}

export async function getUserRoles(userId: string, bustCache = false): Promise<Set<Role>> {
  const now = Date.now();
  const cached = roleCache.get(userId);

  if (!bustCache && cached && now - cached.timestamp < CACHE_TTL) {
    return cached.roles;
  }

  try {
    const { data, error } = await supabaseAdmin.rpc('app_user_roles', { target_user_id: userId });
    if (error) throw error;

    const roles = new Set<Role>((data || []).map((row: any) => normalizeRole(row.role_name || row.name)));
    roleCache.set(userId, { roles, timestamp: now });
    return roles;
  } catch (error) {
    logger.error('Failed to fetch user roles', { userId, error });
    return new Set();
  }
}

export async function hasPermission(userId: string, permission: Permission): Promise<boolean> {
  return (await getUserPermissions(userId)).has(permission);
}

export async function hasAnyRole(userId: string, roles: Role[]): Promise<boolean> {
  const userRoles = await getUserRoles(userId);
  return roles.some((role) => userRoles.has(normalizeRole(role)));
}

export async function hasAllRoles(userId: string, roles: Role[]): Promise<boolean> {
  const userRoles = await getUserRoles(userId);
  return roles.every((role) => userRoles.has(normalizeRole(role)));
}

export function requirePermission(permission: Permission) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user?.id) {
      return res.status(401).json({ success: false, error: 'unauthenticated', message: 'Authentication required' });
    }

    const userPermissions = user.permissions ? new Set(user.permissions) : await getUserPermissions(user.id);
    const hasRequiredPermission = userPermissions.has(permission);
    const hasAdminFallback = ['ADMIN', 'SUPER_ADMIN'].some((role) => (user.roles || [user.role]).includes(role));

    if (!hasRequiredPermission && !hasAdminFallback) {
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

export function requireAnyRole(roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user?.id) {
      return res.status(401).json({ success: false, error: 'unauthenticated', message: 'Authentication required' });
    }

    const userRoles = new Set((user.roles || [user.role]).map(normalizeRole));
    const hasRequiredRole = roles.some((role) => userRoles.has(normalizeRole(role)));

    if (!hasRequiredRole) {
      return res.status(403).json({
        success: false,
        error: 'forbidden',
        message: `Insufficient role. Required one of: ${roles.join(', ')}`,
        required_roles: roles,
      });
    }

    next();
  };
}

export function requireAllRoles(roles: Role[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user?.id) {
      return res.status(401).json({ success: false, error: 'unauthenticated', message: 'Authentication required' });
    }

    const userRoles = new Set((user.roles || [user.role]).map(normalizeRole));
    const hasRequiredRoles = roles.every((role) => userRoles.has(normalizeRole(role)));

    if (!hasRequiredRoles) {
      return res.status(403).json({
        success: false,
        error: 'forbidden',
        message: `Insufficient roles. Required all of: ${roles.join(', ')}`,
        required_roles: roles,
      });
    }

    next();
  };
}

export function clearPermissionCache(userId: string): void {
  permissionCache.delete(userId);
  roleCache.delete(userId);
}

export async function getUserPermissionInfo(userId: string) {
  const [roles, permissions] = await Promise.all([getUserRoles(userId), getUserPermissions(userId)]);

  return {
    roles: Array.from(roles).map((name) => ({ name })),
    permissions: Array.from(permissions),
    permissionDetails: Array.from(permissions).map((name) => ({ name, source: 'role_permissions' })),
    hasAdminAccess: Array.from(roles).some((role) => ['ADMIN', 'SUPER_ADMIN'].includes(role)),
  };
}

