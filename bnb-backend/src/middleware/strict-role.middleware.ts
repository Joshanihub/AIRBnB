/**
 * Strict Role-Based Access Control Middleware
 * Enforces role boundaries - NO cross-role access allowed
 * Production-ready with comprehensive logging
 */

import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { JWTPayload } from '../utils/jwt.js';

/**
 * Middleware to enforce that ONLY specified roles can access a route
 * Blocks ALL other roles - including admins (unless explicitly allowed)
 * 
 * @param allowedRoles Array of roles that can access route
 * @returns Express middleware function
 */
export const requireRole = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Ensure user is authenticated
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'AUTHENTICATION_REQUIRED',
        message: 'You must be authenticated to access this resource'
      });
      return;
    }

    const user = req.user as JWTPayload;
    const userRole = user.role;

    // Validate role format
    if (!Object.values(Role).includes(userRole)) {
      console.error(`[SECURITY] Invalid role detected: ${userRole} for user ${user.id}`);
      res.status(403).json({
        success: false,
        error: 'INVALID_ROLE',
        message: 'Your account has an invalid role assigned. Please contact support.'
      });
      return;
    }

    // Check if user's role is in allowed roles
    if (!allowedRoles.includes(userRole)) {
      console.warn(`[ACCESS_DENIED] User ${user.id} (${userRole}) attempted to access ${req.path} (requires: ${allowedRoles.join(', ')})`);

      res.status(403).json({
        success: false,
        error: 'INSUFFICIENT_PERMISSIONS',
        message: `This resource requires ${allowedRoles.join(' or ')} role. You have ${userRole} role.`,
        requiredRoles: allowedRoles,
        yourRole: userRole
      });
      return;
    }

    // Role authorized - proceed
    console.log(`[ACCESS_GRANTED] User ${user.id} (${userRole}) accessing ${req.path}`);
    next();
  };
};

/**
 * Middleware to ensure ONLY clients can access client routes
 */
export const requireClient = requireRole(Role.CLIENT);

/**
 * Middleware to ensure ONLY hosts can access host routes
 */
export const requireHost = requireRole(Role.HOST);

/**
 * Middleware to ensure ONLY providers can access provider routes
 */
export const requireProvider = requireRole(Role.PROVIDER);

/**
 * Middleware to allow both clients and hosts
 * Useful for shared resources like profiles, notifications
 */
export const requireClientOrHost = requireRole(Role.CLIENT, Role.HOST);

/**
 * Middleware to allow both hosts and providers
 */
export const requireHostOrProvider = requireRole(Role.HOST, Role.PROVIDER);

/**
 * Middleware to verify user owns resource
 * Checks if user ID in token matches resource owner
 */
export const requireOwnership = (ownerIdField: string = 'userId') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: 'AUTHENTICATION_REQUIRED',
        message: 'You must be authenticated to access this resource'
      });
      return;
    }

    const user = req.user as JWTPayload;

    // Get owner ID from request params, body, or query
    const resourceOwnerId = req.params[ownerIdField] || req.body[ownerIdField] || req.query[ownerIdField];

    if (!resourceOwnerId) {
      res.status(400).json({
        success: false,
        error: 'MISSING_OWNER_ID',
        message: `Resource owner ID (${ownerIdField}) is required`
      });
      return;
    }

    // Check ownership
    if (user.id !== parseInt(resourceOwnerId as string)) {
      console.warn(`[OWNERSHIP_DENIED] User ${user.id} attempted to access resource owned by ${resourceOwnerId}`);

      res.status(403).json({
        success: false,
        error: 'NOT_RESOURCE_OWNER',
        message: 'You can only access your own resources'
      });
      return;
    }

    next();
  };
};

/**
 * Middleware to log all access attempts for audit purposes
 */
export const auditAccess = (req: Request, res: Response, next: NextFunction): void => {
  const user = req.user as JWTPayload | undefined;
  const timestamp = new Date().toISOString();
  const method = req.method;
  const path = req.path;
  const ip = req.ip || req.socket.remoteAddress;

  if (user) {
    console.log(`[AUDIT] ${timestamp} | User: ${user.id} (${user.role}) | ${method} ${path} | IP: ${ip}`);
  } else {
    console.log(`[AUDIT] ${timestamp} | Anonymous | ${method} ${path} | IP: ${ip}`);
  }

  next();
};
