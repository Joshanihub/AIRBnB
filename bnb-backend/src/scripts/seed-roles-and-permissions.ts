/**
 * Seed roles and permissions system
 * Run with: npm run seed:roles
 */

import prisma from '../config/db.js';
import { Role, Permission } from '@prisma/client';
import logger from '../utils/logger.js';

// Role definitions with their permissions
const ROLE_PERMISSIONS = {
  [Role.CLIENT]: [
    // Clients can only book and view
    Permission.bookings_create,
    Permission.bookings_update,
    Permission.bookings_cancel,
  ],
  
  [Role.HOST]: [
    // Host permissions - property management
    Permission.listings_create,
    Permission.listings_update,
    Permission.listings_publish,
    // Booking management
    Permission.bookings_create,
    Permission.bookings_update,
    Permission.bookings_view_any,
    // Basic analytics
    Permission.analytics_view,
  ],
  
  [Role.ADMIN]: [
    // Admin permissions - user and content management
    Permission.users_assign_role,
    Permission.users_view_any,
    Permission.listings_view_any,
    Permission.bookings_view_any,
    Permission.payments_view_any,
    Permission.subscriptions_manage,
    Permission.analytics_view,
    Permission.messages_moderate,
    // Admin can act as host for listings
    Permission.listings_create,
    Permission.listings_update,
    Permission.listings_publish,
  ],
  
  [Role.GATEKEEPER]: [
    // Gatekeeper permissions - focused on security and access
    Permission.users_assign_role,
    Permission.users_view_any,
    Permission.audit_view,
    Permission.analytics_view,
    // Limited system access
    Permission.system_configure,
  ],
  
  [Role.STAFF]: [
    // Staff permissions - support operations
    Permission.users_view_any,
    Permission.bookings_view_any,
    Permission.payments_view_any,
    Permission.analytics_view,
    Permission.messages_moderate,
  ],
  
  [Role.SUPER_ADMIN]: [
    // Super admin has all permissions
    ...Object.values(Permission),
  ],
};

async function seedRoles() {
  console.log('🔧 Seeding roles...');
  
  for (const roleName of Object.values(Role)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: { 
        description: getRoleDescription(roleName)
      },
      create: {
        name: roleName,
        description: getRoleDescription(roleName),
      },
    });
    
    console.log(`✅ Role: ${roleName}`);
  }
}

async function seedPermissions() {
  console.log('🔧 Seeding permissions...');
  
  for (const permissionName of Object.values(Permission)) {
    const permission = await prisma.permission.upsert({
      where: { name: permissionName },
      update: { 
        description: getPermissionDescription(permissionName)
      },
      create: {
        name: permissionName,
        description: getPermissionDescription(permissionName),
      },
    });
    
    console.log(`✅ Permission: ${permissionName}`);
  }
}

async function seedRolePermissions() {
  console.log('🔧 Seeding role-permission mappings...');
  
  // Clear existing mappings to ensure clean state
  await prisma.rolePermission.deleteMany({});
  
  for (const [roleName, permissions] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.role.findUnique({ where: { name: roleName as Role } });
    if (!role) {
      console.error(`❌ Role not found: ${roleName}`);
      continue;
    }

    for (const permissionName of permissions) {
      const permission = await prisma.permission.findUnique({ 
        where: { name: permissionName } 
      });
      
      if (!permission) {
        console.error(`❌ Permission not found: ${permissionName}`);
        continue;
      }

      await prisma.rolePermission.upsert({
        where: {
          role_id_permission_id: {
            role_id: role.id,
            permission_id: permission.id,
          },
        },
        update: {},
        create: {
          role_id: role.id,
          permission_id: permission.id,
          created_by: 1, // System user
        },
      });
      
      console.log(`✅ ${roleName} -> ${permissionName}`);
    }
  }
}

async function assignRolesToSeedUsers() {
  console.log('🔧 Assigning roles to seed users...');
  
  const seedUsers = [
    { email: 'admin@bnb.app', roles: [Role.SUPER_ADMIN] },
    { email: 'gatekeeper@bnb.app', roles: [Role.GATEKEEPER] },
    { email: 'host.dev@bnb.app', roles: [Role.HOST] },
    { email: 'host.premium@bnb.app', roles: [Role.HOST] },
    { email: 'client.dev@bnb.app', roles: [Role.CLIENT] },
    { email: 'client.premium@bnb.app', roles: [Role.CLIENT] },
    { email: 'staff@bnb.app', roles: [Role.STAFF] },
    { email: 'admin.staff@bnb.app', roles: [Role.ADMIN, Role.HOST] }, // Admin who can also host
  ];

  for (const seedUser of seedUsers) {
    const user = await prisma.user.findUnique({ where: { email: seedUser.email } });
    if (!user) {
      console.log(`⚠️ User not found: ${seedUser.email}`);
      continue;
    }

    // Clear existing roles
    await prisma.userRole.deleteMany({ where: { user_id: user.id } });

    // Assign new roles
    for (const roleName of seedUser.roles) {
      const role = await prisma.role.findUnique({ where: { name: roleName } });
      if (!role) {
        console.error(`❌ Role not found: ${roleName}`);
        continue;
      }

      await prisma.userRole.upsert({
        where: {
          user_id_role_id: {
            user_id: user.id,
            role_id: role.id,
          },
        },
        update: {},
        create: {
          user_id: user.id,
          role_id: role.id,
          assigned_by: 1, // System user
        },
      });

      console.log(`✅ Assigned ${roleName} to ${seedUser.email}`);
    }
  }
}

function getRoleDescription(role: Role): string {
  const descriptions = {
    [Role.CLIENT]: 'Regular platform users who can book stays and experiences',
    [Role.HOST]: 'Property owners who can create and manage listings',
    [Role.ADMIN]: 'Platform administrators with user and content management capabilities',
    [Role.GATEKEEPER]: 'Security administrators with access control and audit capabilities',
    [Role.STAFF]: 'Support staff with operational permissions',
    [Role.SUPER_ADMIN]: 'System administrators with full platform control',
  };
  return descriptions[role] || 'No description available';
}

function getPermissionDescription(permission: Permission): string {
  const descriptions = {
    [Permission.listings_create]: 'Create new property listings',
    [Permission.listings_update]: 'Update existing property listings',
    [Permission.listings_delete]: 'Delete property listings',
    [Permission.listings_publish]: 'Publish listings to make them visible',
    [Permission.listings_view_any]: 'View any user\'s listings',
    [Permission.bookings_create]: 'Create new bookings',
    [Permission.bookings_update]: 'Update existing bookings',
    [Permission.bookings_cancel]: 'Cancel bookings',
    [Permission.bookings_view_any]: 'View any user\'s bookings',
    [Permission.users_assign_role]: 'Assign or remove user roles',
    [Permission.users_impersonate]: 'Impersonate other users for support',
    [Permission.users_view_any]: 'View any user\'s profile and data',
    [Permission.payments_process]: 'Process payments and refunds',
    [Permission.payments_view_any]: 'View payment transactions',
    [Permission.subscriptions_manage]: 'Manage user subscriptions',
    [Permission.analytics_view]: 'View platform analytics and reports',
    [Permission.system_configure]: 'Configure system settings',
    [Permission.audit_view]: 'View audit logs and system events',
    [Permission.messages_moderate]: 'Moderate user messages and communications',
  };
  return descriptions[permission] || 'No description available';
}

async function main() {
  try {
    console.log('🚀 Starting roles and permissions seeding...\n');
    
    await seedRoles();
    console.log('');
    
    await seedPermissions();
    console.log('');
    
    await seedRolePermissions();
    console.log('');
    
    await assignRolesToSeedUsers();
    console.log('');
    
    console.log('✅ Roles and permissions seeding completed successfully!');
    console.log('\n📋 Summary:');
    console.log(`- ${Object.values(Role).length} roles seeded`);
    console.log(`- ${Object.values(Permission).length} permissions seeded`);
    console.log('- Role-permission mappings established');
    console.log('- Seed users assigned appropriate roles');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    logger.error('Roles and permissions seeding failed', { error });
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export default main;
