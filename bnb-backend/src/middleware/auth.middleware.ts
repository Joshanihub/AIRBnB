import { Request, Response, NextFunction } from 'express';
import { getUserPermissions } from './permissions.middleware.js';
import { findOrCreateLocalUserForSupabaseUser, verifySupabaseAccessToken } from '../services/supabase-auth.service.js';
import { normalizeRole, Role } from '../types/supabase.js';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        role: Role;
        email?: string;
        name?: string;
        supabaseAuthId?: string;
        roles?: Role[];
        permissions?: string[];
      };
    }
  }
}

export interface AuthRequest extends Request {
  user?: {
    id: number;
    role: Role;
    email?: string;
    name?: string;
    supabaseAuthId?: string;
    roles?: Role[];
    permissions?: string[];
  };
}

const attachUser = async (req: AuthRequest, token: string) => {
  const supabaseUser = await verifySupabaseAccessToken(token);
  const syncedUser = await findOrCreateLocalUserForSupabaseUser(supabaseUser);
  const permissions = await getUserPermissions(Number(syncedUser.id));
  const primaryRole = normalizeRole(syncedUser.role);
  const roles = new Set<Role>([primaryRole]);

  if (Array.isArray((syncedUser as any).roles)) {
    for (const role of (syncedUser as any).roles) roles.add(normalizeRole(role));
  }

  req.user = {
    id: Number(syncedUser.id),
    email: syncedUser.email || '',
    role: primaryRole,
    name: syncedUser.name || '',
    supabaseAuthId: syncedUser.supabase_auth_id || supabaseUser.id,
    roles: Array.from(roles),
    permissions: Array.from(permissions),
  };
};

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'unauthenticated', message: 'No Supabase session provided' });
  }

  try {
    await attachUser(req, authHeader.slice('Bearer '.length));
    next();
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      error: 'unauthenticated',
      message: `Invalid Supabase session: ${error.message}`,
    });
  }
};

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return next();

  try {
    await attachUser(req, authHeader.slice('Bearer '.length));
  } catch {
    // Optional auth intentionally ignores invalid sessions.
  }

  next();
};

export const requireRole = (roles: Role[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: 'unauthenticated', message: 'Authentication required' });
    }

    const acceptedRoles = roles.map(normalizeRole);
    const userRoles = req.user.roles || [req.user.role];
    const hasRequiredRole = userRoles.some((role) => acceptedRoles.includes(normalizeRole(role)));

    if (!hasRequiredRole) {
      return res.status(403).json({
        success: false,
        error: 'forbidden',
        message: `Insufficient role. Required one of: ${acceptedRoles.join(', ')}`,
        required_roles: acceptedRoles,
      });
    }

    next();
  };
};

export const requireSuperAdmin = requireRole([Role.SUPER_ADMIN]);

export const refreshPermissions = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  if (req.user?.id) {
    req.user.permissions = Array.from(await getUserPermissions(req.user.id, true));
  }
  next();
};

