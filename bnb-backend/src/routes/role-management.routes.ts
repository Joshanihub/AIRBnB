/**
 * Role Management API Routes
 * Handles role assignment, user permissions, and audit logging
 */

import { Router, Request, Response } from 'express';
import { authenticate, requirePermission } from '../middleware/auth.middleware.js';
import { requirePermission as requirePerm } from '../middleware/permissions.middleware.js';
import prisma from '../config/db.js';
import logger from '../utils/logger.js';
import { Role, Permission } from '@prisma/client';

const router = Router();

const ok = (res: Response, data: any, msg?: string) => res.json({ success: true, ...(msg ? { message: msg } : {}), data });
const err = (res: Response, msg: string, code = 500) => res.status(code).json({ success: false, error: msg });

// Apply authentication to all routes
router.use(authenticate);

/**
 * GET /api/v1/admin/roles
 * Get all available roles with their permissions
 */
router.get('/roles', requirePerm(Permission.users_view_any), async (req: Request, res: Response) => {
  try {
    const roles = await prisma.role.findMany({
      include: {
        role_permissions: {
          include: {
            permission: true
          }
        },
        user_roles: {
          include: {
            user: {
              select: { id: true, email: true, name: true }
            }
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    const rolesWithCounts = roles.map(role => ({
      ...role,
      permission_count: role.role_permissions.length,
      user_count: role.user_roles.length,
      permissions: role.role_permissions.map(rp => rp.permission),
      users: role.user_roles.map(ur => ur.user)
    }));

    ok(res, rolesWithCounts);
  } catch (error) {
    logger.error('Failed to fetch roles', { error });
    err(res, 'Failed to fetch roles');
  }
});

/**
 * GET /api/v1/admin/permissions
 * Get all available permissions
 */
router.get('/permissions', requirePerm(Permission.users_view_any), async (req: Request, res: Response) => {
  try {
    const permissions = await prisma.permission.findMany({
      include: {
        role_permissions: {
          include: {
            role: true
          }
        }
      },
      orderBy: { name: 'asc' }
    });

    const permissionsWithRoles = permissions.map(permission => ({
      ...permission,
      roles: permission.role_permissions.map(rp => rp.role)
    }));

    ok(res, permissionsWithRoles);
  } catch (error) {
    logger.error('Failed to fetch permissions', { error });
    err(res, 'Failed to fetch permissions');
  }
});

/**
 * GET /api/v1/admin/users/:userId/roles
 * Get user's current roles and permissions
 */
router.get('/users/:userId/roles', requirePerm(Permission.users_view_any), async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.userId);
    const requestingUser = (req as any).user;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        user_roles: {
          include: {
            role: {
              include: {
                role_permissions: {
                  include: {
                    permission: true
                  }
                }
              }
            },
            assigned_by_user: {
              select: { id: true, email: true, name: true }
            }
          }
        }
      }
    });

    if (!user) {
      return err(res, 'User not found', 404);
    }

    const roles = user.user_roles.map(ur => ({
      role: ur.role,
      assigned_at: ur.assigned_at,
      assigned_by: ur.assigned_by_user
    }));

    const permissions = new Set<Permission>();
    const permissionDetails: Array<{ name: Permission; source: string }> = [];
    
    for (const userRole of user.user_roles) {
      for (const rolePermission of ur.role.role_permissions) {
        if (!permissions.has(rolePermission.permission.name)) {
          permissions.add(rolePermission.permission.name);
          permissionDetails.push({
            name: rolePermission.permission.name,
            source: ur.role.name
          });
        }
      }
    }

    const result = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        current_role: user.role
      },
      roles,
      permissions: Array.from(permissions),
      permission_details: permissionDetails,
      has_admin_access: roles.some(r => ['ADMIN', 'SUPER_ADMIN'].includes(r.role.name))
    };

    ok(res, result);
  } catch (error) {
    logger.error('Failed to fetch user roles', { userId: req.params.userId, error });
    err(res, 'Failed to fetch user roles');
  }
});

/**
 * POST /api/v1/admin/users/:userId/roles
 * Assign a role to a user
 */
router.post('/users/:userId/roles', requirePerm(Permission.users_assign_role), async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.userId);
    const { role, reason } = req.body;
    const requestingUser = (req as any).user;

    if (!role || !Object.values(Role).includes(role)) {
      return err(res, 'Invalid role specified', 400);
    }

    // Validate user exists
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return err(res, 'User not found', 404);
    }

    // Validate role exists
    const roleRecord = await prisma.role.findUnique({ where: { name: role } });
    if (!roleRecord) {
      return err(res, 'Role not found', 404);
    }

    // Check if user already has this role
    const existingAssignment = await prisma.userRole.findUnique({
      where: {
        user_id_role_id: {
          user_id: userId,
          role_id: roleRecord.id
        }
      }
    });

    if (existingAssignment) {
      return err(res, 'User already has this role', 409);
    }

    // Additional validation for sensitive roles
    if (role === Role.SUPER_ADMIN || role === Role.GATEKEEPER) {
      // Require super admin for these assignments
      const hasSuperAdmin = await prisma.userRole.findFirst({
        where: {
          user_id: requestingUser.id,
          role: { name: Role.SUPER_ADMIN }
        }
      });

      if (!hasSuperAdmin) {
        return err(res, 'Insufficient privileges to assign this role', 403);
      }
    }

    // Create role assignment
    const userRole = await prisma.userRole.create({
      data: {
        user_id: userId,
        role_id: roleRecord.id,
        assigned_by: requestingUser.id,
      },
      include: {
        role: true,
        assigned_by_user: {
          select: { id: true, email: true, name: true }
        }
      }
    });

    // Log to audit
    await prisma.auditLog.create({
      data: {
        user_id: requestingUser.id,
        action: 'ROLE_ASSIGNED',
        entity_type: 'USER',
        entity_id: userId,
        old_values: null,
        new_values: JSON.stringify({
          role: role,
          assigned_by: requestingUser.email,
          reason: reason || 'No reason provided'
        }),
        ip_address: req.ip,
        user_agent: req.get('User-Agent'),
      }
    });

    logger.info('Role assigned', {
      userId,
      role,
      assignedBy: requestingUser.email,
      reason
    });

    ok(res, userRole, 'Role assigned successfully');
  } catch (error) {
    logger.error('Failed to assign role', { userId: req.params.userId, error });
    err(res, 'Failed to assign role');
  }
});

/**
 * DELETE /api/v1/admin/users/:userId/roles/:role
 * Remove a role from a user
 */
router.delete('/users/:userId/roles/:role', requirePerm(Permission.users_assign_role), async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.userId);
    const roleName = req.params.role as Role;
    const { reason } = req.body;
    const requestingUser = (req as any).user;

    if (!Object.values(Role).includes(roleName)) {
      return err(res, 'Invalid role specified', 400);
    }

    // Validate user exists
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return err(res, 'User not found', 404);
    }

    // Find role assignment
    const roleRecord = await prisma.role.findUnique({ where: { name: roleName } });
    if (!roleRecord) {
      return err(res, 'Role not found', 404);
    }

    const userRole = await prisma.userRole.findUnique({
      where: {
        user_id_role_id: {
          user_id: userId,
          role_id: roleRecord.id
        }
      }
    });

    if (!userRole) {
      return err(res, 'User does not have this role', 404);
    }

    // Prevent removing last super admin
    if (roleName === Role.SUPER_ADMIN) {
      const superAdminCount = await prisma.userRole.count({
        where: {
          role: { name: Role.SUPER_ADMIN },
          user_id: { not: userId } // Exclude current user
        }
      });

      if (superAdminCount === 0) {
        return err(res, 'Cannot remove the last super admin', 400);
      }
    }

    // Additional validation for sensitive roles
    if (roleName === Role.SUPER_ADMIN || roleName === Role.GATEKEEPER) {
      // Require super admin for these removals
      const hasSuperAdmin = await prisma.userRole.findFirst({
        where: {
          user_id: requestingUser.id,
          role: { name: Role.SUPER_ADMIN }
        }
      });

      if (!hasSuperAdmin) {
        return err(res, 'Insufficient privileges to remove this role', 403);
      }
    }

    // Remove role assignment
    await prisma.userRole.delete({
      where: {
        user_id_role_id: {
          user_id: userId,
          role_id: roleRecord.id
        }
      }
    });

    // Log to audit
    await prisma.auditLog.create({
      data: {
        user_id: requestingUser.id,
        action: 'ROLE_REMOVED',
        entity_type: 'USER',
        entity_id: userId,
        old_values: JSON.stringify({
          role: roleName,
          assigned_by: requestingUser.email,
          reason: reason || 'No reason provided'
        }),
        new_values: null,
        ip_address: req.ip,
        user_agent: req.get('User-Agent'),
      }
    });

    logger.info('Role removed', {
      userId,
      role: roleName,
      removedBy: requestingUser.email,
      reason
    });

    ok(res, null, 'Role removed successfully');
  } catch (error) {
    logger.error('Failed to remove role', { userId: req.params.userId, error });
    err(res, 'Failed to remove role');
  }
});

/**
 * POST /api/v1/admin/users/:userId/impersonate
 * Impersonate a user (requires users:impersonate permission)
 */
router.post('/users/:userId/impersonate', requirePerm(Permission.users_impersonate), async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.userId);
    const requestingUser = (req as any).user;

    // Validate user exists
    const user = await prisma.user.findUnique({ 
      where: { id: userId },
      include: {
        user_roles: {
          include: { role: true }
        }
      }
    });

    if (!user) {
      return err(res, 'User not found', 404);
    }

    // Prevent self-impersonation
    if (userId === requestingUser.id) {
      return err(res, 'Cannot impersonate yourself', 400);
    }

    // Prevent impersonating other super admins
    const hasSuperAdminRole = user.user_roles.some(ur => ur.role.name === Role.SUPER_ADMIN);
    if (hasSuperAdminRole) {
      return err(res, 'Cannot impersonate super admin users', 403);
    }

    // Log impersonation start
    await prisma.auditLog.create({
      data: {
        user_id: requestingUser.id,
        action: 'IMPERSONATION_STARTED',
        entity_type: 'USER',
        entity_id: userId,
        new_values: JSON.stringify({
          impersonated_user: user.email,
          impersonated_by: requestingUser.email
        }),
        ip_address: req.ip,
        user_agent: req.get('User-Agent'),
      }
    });

    // In a real implementation, you would create a temporary token or session
    // For now, return the user data that would be used for impersonation
    const impersonationToken = `impersonate_${userId}_${Date.now()}`;

    logger.info('User impersonation started', {
      impersonatedUserId: userId,
      impersonatedEmail: user.email,
      impersonatedBy: requestingUser.email
    });

    ok(res, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        roles: user.user_roles.map(ur => ur.role.name)
      },
      token: impersonationToken,
      expires_at: new Date(Date.now() + 60 * 60 * 1000) // 1 hour
    }, 'Impersonation session created');
  } catch (error) {
    logger.error('Failed to start impersonation', { userId: req.params.userId, error });
    err(res, 'Failed to start impersonation');
  }
});

export default router;
