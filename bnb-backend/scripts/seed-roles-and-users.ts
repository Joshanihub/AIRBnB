#!/usr/bin/env node

/**
 * Role and Permission Seeder Script
 * 
 * This script seeds the database with:
 * - Role definitions (SUPER_ADMIN, ADMIN, GATEKEEPER, HOST, CLIENT, STAFF)
 * - Permission definitions 
 * - Role-permission mappings
 * - User role assignments for test accounts
 * 
 * Usage: npm run seed:roles
 * Environment: development only (safety check)
 */

import { PrismaClient, Role, Permission } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Safety check - only run in development
if (process.env.NODE_ENV !== 'development') {
  console.error('❌ ERROR: This script can only run in development environment');
  console.error('Set NODE_ENV=development to proceed');
  process.exit(1);
}

// Role definitions with descriptions
const ROLE_DEFINITIONS = [
  { name: Role.SUPER_ADMIN, description: 'Super administrator with full system access' },
  { name: Role.ADMIN, description: 'Administrator with management capabilities' },
  { name: Role.GATEKEEPER, description: 'Gatekeeper with role assignment and approval powers' },
  { name: Role.HOST, description: 'Host who can create and manage properties' },
  { name: Role.CLIENT, description: 'Client who can book properties' },
  { name: Role.STAFF, description: 'Staff member with limited administrative access' },
];

// Permission definitions with descriptions
const PERMISSION_DEFINITIONS = [
  // Listing permissions
  { name: 'listings_create' as Permission, description: 'Create new property listings' },
  { name: 'listings_update' as Permission, description: 'Update existing property listings' },
  { name: 'listings_delete' as Permission, description: 'Delete property listings' },
  { name: 'listings_publish' as Permission, description: 'Publish property listings' },
  { name: 'listings_view_any' as Permission, description: 'View any property listings' },

  // Booking permissions  
  { name: 'bookings_create' as Permission, description: 'Create new bookings' },
  { name: 'bookings_update' as Permission, description: 'Update existing bookings' },
  { name: 'bookings_cancel' as Permission, description: 'Cancel bookings' },
  { name: 'bookings_view_any' as Permission, description: 'View any bookings' },

  // User management permissions
  { name: 'users_assign_role' as Permission, description: 'Assign roles to users' },
  { name: 'users_impersonate' as Permission, description: 'Impersonate other users' },
  { name: 'users_view_any' as Permission, description: 'View any user profiles' },

  // Financial permissions
  { name: 'payments_process' as Permission, description: 'Process payments and payouts' },
  { name: 'payments_view_any' as Permission, description: 'View payment information' },

  // System permissions
  { name: 'subscriptions_manage' as Permission, description: 'Manage user subscriptions' },
  { name: 'analytics_view' as Permission, description: 'View system analytics' },
  { name: 'system_configure' as Permission, description: 'Modify system configuration' },
  { name: 'audit_view' as Permission, description: 'View audit logs' },
  { name: 'messages_moderate' as Permission, description: 'Moderate user messages' },
];

// Role-permission mappings
const ROLE_PERMISSIONS = {
  [Role.SUPER_ADMIN]: Object.values(Permission), // Super admins have all permissions
  
  [Role.ADMIN]: [
    'listings_view_any' as Permission,
    'bookings_view_any' as Permission,
    'users_view_any' as Permission,
    'payments_process' as Permission,
    'payments_view_any' as Permission,
    'subscriptions_manage' as Permission,
    'messages_moderate' as Permission,
    'analytics_view' as Permission,
    'audit_view' as Permission,
  ],
  
  [Role.GATEKEEPER]: [
    'users_assign_role' as Permission,
    'users_view_any' as Permission,
    'listings_view_any' as Permission,
    'analytics_view' as Permission,
    'audit_view' as Permission,
  ],
  
  [Role.HOST]: [
    'listings_create' as Permission,
    'listings_update' as Permission,
    'listings_delete' as Permission,
    'listings_publish' as Permission,
    'bookings_view_any' as Permission, // Their own bookings
  ],
  
  [Role.CLIENT]: [
    'bookings_create' as Permission,
    'bookings_update' as Permission,
    'bookings_cancel' as Permission,
  ],
  
  [Role.STAFF]: [
    'listings_view_any' as Permission,
    'bookings_view_any' as Permission,
    'messages_moderate' as Permission,
    'analytics_view' as Permission,
  ],
};

// Test account role assignments
const TEST_ACCOUNT_ROLES = [
  { email: 'admin@bnb.app', roles: [Role.SUPER_ADMIN] },
  { email: 'gatekeeper@bnb.app', roles: [Role.GATEKEEPER] },
  { email: 'host.dev@bnb.app', roles: [Role.HOST] },
  { email: 'host.premium@bnb.app', roles: [Role.HOST] },
  { email: 'client.dev@bnb.app', roles: [Role.CLIENT] },
  { email: 'client.premium@bnb.app', roles: [Role.CLIENT] },
];

async function seedRoles() {
  console.log('📋 Seeding roles...');
  
  for (const roleDef of ROLE_DEFINITIONS) {
    await prisma.roleDefinition.upsert({
      where: { name: roleDef.name },
      update: { description: roleDef.description },
      create: roleDef,
    });
    console.log(`  ✅ Role: ${roleDef.name}`);
  }
}

async function seedPermissions() {
  console.log('🔐 Seeding permissions...');
  
  for (const permDef of PERMISSION_DEFINITIONS) {
    await prisma.permissionDefinition.upsert({
      where: { name: permDef.name },
      update: { description: permDef.description },
      create: permDef,
    });
    console.log(`  ✅ Permission: ${permDef.name}`);
  }
}

async function seedRolePermissions() {
  console.log('🔗 Seeding role-permission mappings...');
  
  for (const [roleName, permissions] of Object.entries(ROLE_PERMISSIONS)) {
    const role = await prisma.roleDefinition.findUnique({
      where: { name: roleName as Role }
    });
    
    if (!role) {
      console.error(`❌ Role not found: ${roleName}`);
      continue;
    }
    
    for (const permissionName of permissions) {
      const permission = await prisma.permissionDefinition.findUnique({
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
          }
        },
        update: {},
        create: {
          role_id: role.id,
          permission_id: permission.id,
          created_by: 1, // System user
        }
      });
    }
    
    console.log(`  ✅ Mapped ${permissions.length} permissions to ${roleName}`);
  }
}

async function seedUserRoles() {
  console.log('👥 Seeding user role assignments...');
  
  for (const account of TEST_ACCOUNT_ROLES) {
    const user = await prisma.user.findUnique({
      where: { email: account.email }
    });
    
    if (!user) {
      console.log(`  ⚠️  User not found: ${account.email}`);
      continue;
    }
    
    for (const roleName of account.roles) {
      const role = await prisma.roleDefinition.findUnique({
        where: { name: roleName }
      });
      
      if (!role) {
        console.error(`❌ Role not found: ${roleName}`);
        continue;
      }
      
      await prisma.userRole.upsert({
        where: {
          user_id_role_id: {
            user_id: user.id,
            role_id: role.id,
          }
        },
        update: {},
        create: {
          user_id: user.id,
          role_id: role.id,
          assigned_by: user.id, // Self-assigned for test accounts
        }
      });
      
      console.log(`  ✅ Assigned ${roleName} to ${account.email}`);
    }
  }
}

async function createMissingTestUsers() {
  console.log('👤 Creating missing test users...');
  
  const testUsers = [
    { email: 'admin@bnb.app', name: 'Admin User', password: 'Admin@12345', role: Role.SUPER_ADMIN },
    { email: 'gatekeeper@bnb.app', name: 'Gatekeeper User', password: 'Gatekeeper@12345', role: Role.GATEKEEPER },
    { email: 'host.dev@bnb.app', name: 'Dev Host', password: 'Host@12345', role: Role.HOST },
    { email: 'host.premium@bnb.app', name: 'Premium Host', password: 'Host@12345', role: Role.HOST },
    { email: 'client.dev@bnb.app', name: 'Dev Client', password: 'Client@12345', role: Role.CLIENT },
    { email: 'client.premium@bnb.app', name: 'Premium Client', password: 'Client@12345', role: Role.CLIENT },
  ];
  
  for (const testUser of testUsers) {
    const existingUser = await prisma.user.findUnique({
      where: { email: testUser.email }
    });
    
    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(testUser.password, 10);
      
      await prisma.user.create({
        data: {
          email: testUser.email,
          name: testUser.name,
          passwordHash: hashedPassword,
          role: testUser.role,
          is_active: true,
          is_verified: true,
        }
      });
      
      console.log(`  ✅ Created user: ${testUser.email}`);
    } else {
      console.log(`  ℹ️  User exists: ${testUser.email}`);
    }
  }
}

async function main() {
  console.log('🚀 Starting role and permission seeder...\n');
  
  try {
    await createMissingTestUsers();
    await seedRoles();
    await seedPermissions();
    await seedRolePermissions();
    await seedUserRoles();
    
    console.log('\n✅ Role and permission seeding completed successfully!');
    console.log('\n📊 Summary:');
    console.log(`  - Roles: ${ROLE_DEFINITIONS.length}`);
    console.log(`  - Permissions: ${PERMISSION_DEFINITIONS.length}`);
    console.log(`  - Test accounts: ${TEST_ACCOUNT_ROLES.length}`);
    
    console.log('\n🔑 Test Credentials:');
    console.log('  admin@bnb.app / Admin@12345 (Super Admin)');
    console.log('  gatekeeper@bnb.app / Gatekeeper@12345 (Gatekeeper)');
    console.log('  host.dev@bnb.app / Host@12345 (Host)');
    console.log('  client.dev@bnb.app / Client@12345 (Client)');
    
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled Rejection:', error);
  process.exit(1);
});

// Run the seeder
main();
