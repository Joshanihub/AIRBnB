const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function nukeAndRebuild() {
  console.log('🔥 PHASE 2: THE NUKE BUTTON');
  console.log('============================');

  try {
    // 1. Delete all data from tables (order matters for foreign keys)
    console.log('🗑️ Deleting all tokens, sessions, and logs...');
    await prisma.refreshToken.deleteMany({});
    await prisma.otp.deleteMany({});
    await prisma.phoneOtp.deleteMany({});
    await prisma.passwordReset.deleteMany({});
    await prisma.auditLog.deleteMany({});
    await prisma.notification.deleteMany({});

    console.log('🗑️ Deleting all bookings and payments...');
    await prisma.payment.deleteMany({});
    await prisma.booking.deleteMany({});

    console.log('🗑️ Deleting all room data...');
    await prisma.roomImage.deleteMany({});
    await prisma.roomService.deleteMany({});
    await prisma.room.deleteMany({});

    console.log('🗑️ Deleting all users...');
    await prisma.user.deleteMany({});

    console.log('✅ DATABASE WIPED SUCCESSFULLY.');
    console.log('\n🏗️ PHASE 3: REBUILDING AUTH (The Boring But Bulletproof Way)');
    console.log('===========================================================');

    const passwordHash = await bcrypt.hash('Client@12345', 10);
    const hostPasswordHash = await bcrypt.hash('Host@12345', 10);
    const adminPasswordHash = await bcrypt.hash('Admin@12345', 10);

    // ✅ CLIENT (Email)
    console.log('👤 Creating CLIENT (Email)...');
    await prisma.user.create({
      data: {
        email: 'client.dev@bnb.app',
        name: 'Dev Client',
        password_hash: passwordHash,
        role: 'CLIENT',
        auth_provider: 'EMAIL',
        is_active: true,
        is_verified: true,
        trust_score: 100
      }
    });

    // ✅ CLIENT (Phone)
    console.log('👤 Creating CLIENT (Phone)...');
    await prisma.user.create({
      data: {
        phone: '254711000001',
        name: 'Phone Client',
        role: 'CLIENT',
        auth_provider: 'PHONE',
        is_active: true,
        is_verified: true,
        trust_score: 100
      }
    });

    // ✅ HOST (Email)
    console.log('🏠 Creating HOST (Email)...');
    await prisma.user.create({
      data: {
        email: 'host.dev@bnb.app',
        name: 'Dev Host',
        password_hash: hostPasswordHash,
        role: 'HOST',
        auth_provider: 'EMAIL',
        is_active: true,
        is_verified: true,
        trust_score: 100
      }
    });

    // ✅ HOST (Phone)
    console.log('🏠 Creating HOST (Phone)...');
    await prisma.user.create({
      data: {
        phone: '254722000002',
        name: 'Phone Host',
        role: 'HOST',
        auth_provider: 'PHONE',
        is_active: true,
        is_verified: true,
        trust_score: 100
      }
    });

    // 🔐 SUPER ADMIN (Login Only)
    console.log('🔐 Creating SUPER ADMIN...');
    await prisma.user.create({
      data: {
        email: 'admin@bnb.app',
        name: 'System Admin',
        password_hash: adminPasswordHash,
        role: 'SUPER_ADMIN',
        auth_provider: 'EMAIL',
        is_active: true,
        is_verified: true,
        trust_score: 100
      }
    });

    console.log('\n🎉 AUTH RESET COMPLETE!');
    console.log('=======================');
    console.log('Final Credential Summary:');
    console.log('1. CLIENT (Email): client.dev@bnb.app / Client@12345');
    console.log('2. CLIENT (Phone): 254711000001 (OTP: 123456 - assuming bypass)');
    console.log('3. HOST (Email): host.dev@bnb.app / Host@12345');
    console.log('4. HOST (Phone): 254722000002 (OTP: 123456)');
    console.log('5. SUPER_ADMIN: admin@bnb.app / Admin@12345');

  } catch (error) {
    console.error('❌ FATAL ERROR DURING NUKE:', error);
  } finally {
    await prisma.$disconnect();
  }
}

nukeAndRebuild();
