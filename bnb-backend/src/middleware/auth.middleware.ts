import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JWTPayload } from '../utils/jwt.js';
import prisma from '../config/db.js';
import { Role } from '@prisma/client';

declare global {
    namespace Express {
        interface Request {
            user?: JWTPayload;
        }
    }
}

export interface AuthRequest extends Request {
    user?: JWTPayload;
}

export const authenticate = async (req: AuthRequest, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = verifyAccessToken(token);

        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: { id: true, email: true, role: true, is_active: true },
        });

        if (!user || !user.is_active) {
            return res.status(401).json({ message: 'Unauthorized: Invalid token or inactive account' });
        }

        req.user = {
            id: user.id,
            email: user.email || '',
            role: user.role,
        };

        next();
    } catch (error: any) {
        return res.status(401).json({ message: `Unauthorized: ${error.message}` });
    }
};

export const requireRole = (roles: Role[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
        }
        next();
    };
};

export const requireSuperAdmin = requireRole([Role.SUPER_ADMIN]);
