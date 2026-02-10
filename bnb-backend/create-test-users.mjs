import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();

async function createTestUsers() {
  try {
    // Create CLIENT user
    const clientPassword = await bcrypt.hash('Client@12345', 10);
    const client = await prisma.user.create({
      data: {
        email: 'client.dev@bnb.app',
        name: 'Test Client',
        passwordHash: clientPassword,
        phone: '254711000001',
        role: 'CLIENT',
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    // Create HOST user
    const hostPassword = await bcrypt.hash('Host@12345', 10);
    const host = await prisma.user.create({
      data: {
        email: 'host.dev@bnb.app',
        name: 'Test Host',
        passwordHash: hostPassword,
        phone: '254722000002',
        role: 'HOST',
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    // Create SUPER_ADMIN user
    const adminPassword = await bcrypt.hash('Admin@12345', 10);
    const admin = await prisma.user.create({
      data: {
        email: 'admin@bnb.app',
        name: 'Super Admin',
        passwordHash: adminPassword,
        role: 'SUPER_ADMIN',
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    // Create Gatekeeper (special user for admin access)
    const gatekeeperPassword = await bcrypt.hash('Gatekeeper@12345', 10);
    const gatekeeper = await prisma.user.create({
      data: {
        email: 'gatekeeper@bnb.app',
        name: 'Gatekeeper',
        passwordHash: gatekeeperPassword,
        role: 'SUPER_ADMIN',
        is_active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });

    console.log('✅ Test users created successfully:');
    console.log('👤 CLIENT:', client.email, '| ID:', client.id);
    console.log('👤 HOST:', host.email, '| ID:', host.id);
    console.log('👤 SUPER_ADMIN:', admin.email, '| ID:', admin.id);
    console.log('👤 GATEKEEPER:', gatekeeper.email, '| ID:', gatekeeper.id);

  } catch (error) {
    console.error('❌ Error creating users:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createTestUsers();
