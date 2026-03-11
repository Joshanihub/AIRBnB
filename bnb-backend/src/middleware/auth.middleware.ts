import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JWTPayload } from '../utils/jwt.js';
import prisma from '../config/db.js';
import { Role } from '@prisma/client';
import { getUserPermissions, clearPermissionCache } from './permissions.middleware.js';

declare global {
    namespace Express {
        interface Request {
            user?: JWTPayload & {
                roles?: Role[];
                permissions?: string[];
            };
        }
    }
}

export interface AuthRequest extends Request {
    user?: JWTPayload & {
        roles?: Role[];
        permissions?: string[];
    };
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, error: 'unauthenticated', message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = verifyAccessToken(token);

        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: { 
                id: true, 
                email: true, 
                role: true, 
                is_active: true,
                name: true
            },
        });

        if (!user || !user.is_active) {
            return res.status(401).json({ 
                success: false, 
                error: 'unauthenticated', 
                message: 'Invalid token or inactive account' 
            });
        }

        // Get user's roles and permissions
        const userRoles = await prisma.userRole.findMany({
            where: { user_id: user.id },
            include: { role: true }
        });

        const roles = userRoles.map(ur => ur.role.name);
        const permissions = await getUserPermissions(user.id);

        req.user = {
            id: user.id,
            email: user.email || '',
            role: user.role,
            name: user.name || '',
            roles,
            permissions: Array.from(permissions)
        };

        next();
    } catch (error: any) {
        return res.status(401).json({ 
            success: false, 
            error: 'unauthenticated', 
            message: `Invalid token: ${error.message}` 
        });
    }
};

export const requireRole = (roles: Role[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false, 
                error: 'unauthenticated',
                message: 'Authentication required' 
            });
        }

        // Check primary role or any assigned roles
        const hasRequiredRole = roles.includes(req.user.role) || 
            (req.user.roles && req.user.roles.some(role => roles.includes(role)));

        if (!hasRequiredRole) {
            return res.status(403).json({ 
                success: false, 
                error: 'forbidden',
                message: `Insufficient role. Required one of: ${roles.join(', ')}`,
                required_roles: roles
            });
        }

        next();
    };
};

export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        // No token provided, continue without authentication
        return next();
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = verifyAccessToken(token);

        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: { 
                id: true, 
                email: true, 
                role: true, 
                is_active: true,
                name: true
            },
        });

        if (!user || !user.is_active) {
            // Invalid token, continue without authentication
            return next();
        }

        // Get user's roles and permissions
        const userRoles = await prisma.userRole.findMany({
            where: { user_id: user.id },
            include: { role: true }
        });

        const roles = userRoles.map(ur => ur.role.name);
        const permissions = await getUserPermissions(user.id);

        req.user = {
            id: user.id,
            email: user.email || '',
            role: user.role,
            name: user.name || '',
            roles,
            permissions: Array.from(permissions)
        };

        next();
    } catch (error: any) {
        // Invalid token, continue without authentication
        next();
    }
};

export const requireSuperAdmin = requireRole([Role.SUPER_ADMIN]);

/**
 * Middleware to refresh user permissions after role changes
 */
export const refreshPermissions = async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user && req.user.id) {
        clearPermissionCache(req.user.id);
    }
    next();
};
