/**
 * ============================================================
 * MIRA PLATFORM — FULL DEVELOPMENT SEED SCRIPT
 * ============================================================
 * WARNING: DEV/STAGING ONLY. NEVER run against production.
 *
 * Usage:
 *   NODE_ENV=development npx tsx scripts/seed-all-dev.ts
 *   or via npm:
 *   npm run seed:dev
 *
 * What it does:
 *  1. Guards against production execution
 *  2. Asks for confirmation before deleting user data
 *  3. Clears non-seed users and demo data
 *  4. Seeds 6 canonical test accounts with hashed passwords
 *  5. Enrolls SUPER_ADMIN + GATEKEEPER in TOTP 2FA with backup codes
 *  6. Seeds a standard property (host.dev) + premium hotel (host.premium)
 *  7. Seeds room types, room-service menu, minibar, housekeeping for hotel
 *  8. Seeds subscriptions for premium accounts
 *  9. Seeds test bookings so flows are immediately testable
 * 10. Writes SECURE_DEV_CREDENTIALS.md
 * ============================================================
 */

import { PrismaClient, Role, AuthProvider, BookingStatus, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import speakeasy from 'speakeasy';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;
const DEV_OTP = '123456';
const DEV_PHONE_CLIENT = '+254711000001';
const DEV_PHONE_HOST   = '+254722000002';

// ── Seed credentials ────────────────────────────────────────────────────────
const SEED_USERS = {
  SUPER_ADMIN: {
    email: 'admin@bnb.app',
    password: 'Admin@12345',
    role: Role.SUPER_ADMIN,
    name: 'Super Admin',
    require2FA: true,
  },
  GATEKEEPER: {
    email: 'gatekeeper@bnb.app',
    password: 'Gatekeeper@12345',
    role: Role.GATEKEEPER,
    name: 'Gatekeeper',
    require2FA: true,
  },
  HOST_DEV: {
    email: 'host.dev@bnb.app',
    password: 'Host@12345',
    role: Role.HOST,
    name: 'Host Dev',
    phone: DEV_PHONE_HOST,
  },
  HOST_PREMIUM: {
    email: 'host.premium@bnb.app',
    password: 'HostPremium@12345',
    role: Role.HOST,
    name: 'Host Premium',
  },
  CLIENT_DEV: {
    email: 'client.dev@bnb.app',
    password: 'Client@12345',
    role: Role.CLIENT,
    name: 'Client Dev',
    phone: DEV_PHONE_CLIENT,
  },
  CLIENT_PREMIUM: {
    email: 'client.premium@bnb.app',
    password: 'ClientPremium@12345',
    role: Role.CLIENT,
    name: 'Client Premium',
  },
} as const;

const SEED_EMAILS = Object.values(SEED_USERS).map(u => u.email);

// ── Helpers ──────────────────────────────────────────────────────────────────
function log(msg: string) { console.log(`  ${msg}`); }
function section(title: string) {
  console.log(`\n${'─'.repeat(60)}`);
  console.log(`  ${title}`);
  console.log('─'.repeat(60));
}

async function confirm(question: string): Promise<boolean> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => {
    rl.question(`\n${question} (yes/no): `, answer => {
      rl.close();
      resolve(answer.toLowerCase() === 'yes');
    });
  });
}

/** Generate 8 one-time backup codes (plain text returned, hashed stored) */
function generateBackupCodes(): { plain: string[]; hashed: string[] } {
  const plain: string[] = [];
  const hashed: string[] = [];
  for (let i = 0; i < 8; i++) {
    const code = crypto.randomBytes(4).toString('hex').toUpperCase(); // e.g. A3F7C2D9
    plain.push(code);
    hashed.push(crypto.createHash('sha256').update(code).digest('hex'));
  }
  return { plain, hashed };
}

/** Enroll user in TOTP 2FA and return the plain backup codes for display */
async function enroll2FA(userId: number, userEmail: string): Promise<{ secret: string; otpAuthUrl: string; backupCodesPlain: string[] }> {
  const secretObj = speakeasy.generateSecret({
    name: `Mira:${userEmail}`,
    issuer: 'Mira Platform',
    length: 32,
  });
  const secret = secretObj.base32;
  const otpAuthUrl = secretObj.otpauth_url || '';
  const { plain, hashed } = generateBackupCodes();

  await prisma.user2FASecret.upsert({
    where: { user_id: userId },
    update: { secret, backup_codes: hashed, updated_at: new Date() },
    create: { user_id: userId, secret, backup_codes: hashed },
  });

  await prisma.user.update({
    where: { id: userId },
    data: { two_factor_enabled: true },
  });

  return { secret, otpAuthUrl, backupCodesPlain: plain };
}

// ── Phase 1: Guard ────────────────────────────────────────────────────────────
async function guardEnvironment() {
  section('ENVIRONMENT GUARD');
  const env = process.env.NODE_ENV;
  if (env === 'production') {
    console.error('  ❌  NODE_ENV=production — aborting. This script must NOT run in production.');
    process.exit(1);
  }
  log(`✅  NODE_ENV="${env}" — safe to continue.`);
}

// ── Phase 2: Clear ────────────────────────────────────────────────────────────
async function clearDevData() {
  section('CLEAR NON-SEED DATA');

  const ok = await confirm(
    '⚠️  This will DELETE all users except the 6 seed accounts. Continue?'
  );
  if (!ok) {
    log('Skipped. Existing data untouched.');
    return;
  }

  // Order matters (FK constraints)
  log('Deleting dependent records for non-seed users…');

  // Get seed user IDs
  const seedUsers = await prisma.user.findMany({
    where: { email: { in: SEED_EMAILS as unknown as string[] } },
    select: { id: true },
  });
  const seedIds = seedUsers.map(u => u.id);

  // Cascade delete non-seed users
  await prisma.user.deleteMany({
    where: { id: { notIn: seedIds.length > 0 ? seedIds : [-1] } },
  });

  log('✅  Non-seed users removed.');
}

// ── Phase 3: Upsert seed users ───────────────────────────────────────────────
async function upsertUser(cfg: {
  email: string;
  password: string;
  role: Role;
  name: string;
  phone?: string;
}): Promise<{ id: number }> {
  const passwordHash = await bcrypt.hash(cfg.password, SALT_ROUNDS);
  const data: any = {
    name: cfg.name,
    passwordHash,
    role: cfg.role,
    auth_provider: AuthProvider.EMAIL,
    is_active: true,
    is_verified: true,
    host_approved: cfg.role === Role.HOST ? true : null,
  };
  if (cfg.phone) data.phone = cfg.phone;

  const user = await prisma.user.upsert({
    where: { email: cfg.email },
    update: data,
    create: { email: cfg.email, ...data },
  });

  // Seed dev phone OTP for phone-enabled accounts
  if (cfg.phone) {
    await prisma.otp.upsert({
      where: { identifier_type: { identifier: cfg.phone, type: 'login' } },
      update: { otp: DEV_OTP, expires_at: new Date('2099-12-31') },
      create: {
        identifier: cfg.phone,
        type: 'login',
        otp: DEV_OTP,
        expires_at: new Date('2099-12-31'),
      },
    });
  }

  return { id: user.id };
}

// ── Phase 4: Properties ───────────────────────────────────────────────────────
async function seedStandardProperty(hostId: number): Promise<number> {
  const room = await prisma.room.upsert({
    where: { id: 1 } as any,
    update: {
      name: 'Cozy Nairobi Studio',
      owner_id: hostId,
      is_published: true,
      is_active: true,
      published_at: new Date(),
    },
    create: {
      owner_id: hostId,
      name: 'Cozy Nairobi Studio',
      description: 'A comfortable studio apartment in the heart of Nairobi. Perfect for short stays.',
      about_space: 'Modern studio with all amenities. Self check-in available.',
      price_per_night: 5000,       // KES 5000 → stored as smallest unit cents (50 USD)
      cleaning_fee: 500,
      currency: 'KES',
      capacity: 2,
      bedrooms: 1,
      beds: 1,
      baths: 1,
      is_active: true,
      is_published: true,
      published_at: new Date(),
      latitude: -1.2921,
      longitude: 36.8219,
      location: 'Nairobi, Kenya',
      address: 'Westlands, Nairobi, Kenya',
      category: 'STAY',
      cancellation_policy: 'moderate',
      self_check_in: true,
      house_rules: { pets: false, smoking: false, parties: false },
    },
  });

  // Seed images
  await prisma.roomImage.createMany({
    data: [
      { room_id: room.id, image_url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', is_primary: true },
      { room_id: room.id, image_url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800', is_primary: false },
    ],
    skipDuplicates: true,
  });

  // Seed calendar availability (blocked dates example)
  log(`  ✅  Standard property seeded (id=${room.id})`);
  return room.id;
}

async function seedHotelProperty(hostPremiumId: number): Promise<number> {
  // Create or find the premium hotel
  let hotel = await prisma.room.findFirst({
    where: { owner_id: hostPremiumId, name: 'Mira Grand Hotel & Suites' },
  });

  if (!hotel) {
    hotel = await prisma.room.create({
      data: {
        owner_id: hostPremiumId,
        name: 'Mira Grand Hotel & Suites',
        description: 'A luxury hotel experience in Nairobi. Multiple room types, room service, spa and more.',
        about_space: 'Full-service hotel with concierge, restaurant, spa, and business center. Room service available 24/7.',
        price_per_night: 15000,
        cleaning_fee: 1000,
        currency: 'KES',
        capacity: 4,
        bedrooms: 2,
        beds: 2,
        baths: 2,
        is_active: true,
        is_published: true,
        published_at: new Date(),
        latitude: -1.2864,
        longitude: 36.8172,
        location: 'Nairobi, Kenya',
        address: 'Upper Hill, Nairobi, Kenya',
        category: 'STAY',
        cancellation_policy: 'strict',
        self_check_in: false,
        is_spotlight: true,
        house_rules: { pets: false, smoking: false, parties: false, quiet_hours: '22:00-07:00' },
      },
    });
  }

  const hotelId = hotel.id;

  // Seed hotel images
  await prisma.roomImage.createMany({
    data: [
      { room_id: hotelId, image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800', is_primary: true },
      { room_id: hotelId, image_url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800', is_primary: false },
    ],
    skipDuplicates: true,
  });

  // ── Room Types ──────────────────────────────────────────────────────────────
  const existingTypes = await prisma.roomType.findMany({ where: { room_id: hotelId } });
  if (existingTypes.length === 0) {
    await prisma.roomType.createMany({
      data: [
        {
          room_id: hotelId,
          name: 'Standard Room',
          description: 'Comfortable standard room with city view. Ideal for solo travelers or couples.',
          price_per_night: 12000,
          capacity: 2,
          quantity: 10,
          amenities: ['WiFi', 'Air Conditioning', 'Flat-screen TV', 'Mini-fridge', 'Safe'],
          images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'],
          is_active: true,
        },
        {
          room_id: hotelId,
          name: 'Deluxe Suite',
          description: 'Spacious deluxe suite with panoramic views, separate living area and premium amenities.',
          price_per_night: 25000,
          capacity: 3,
          quantity: 5,
          amenities: ['WiFi', 'Air Conditioning', 'Flat-screen TV', 'Mini-bar', 'Jacuzzi', 'Safe', 'Bathrobe', 'Espresso Machine'],
          images: ['https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800'],
          is_active: true,
        },
      ],
    });
    log(`  ✅  Hotel room types seeded`);
  }

  // ── Room Service Menu ───────────────────────────────────────────────────────
  const existingMenu = await prisma.roomMenuItem.findMany({ where: { room_id: hotelId } });
  if (existingMenu.length === 0) {
    await prisma.roomMenuItem.createMany({
      data: [
        {
          room_id: hotelId,
          name: 'Continental Breakfast',
          description: 'Freshly baked pastries, fruits, yogurt, and coffee.',
          category: 'food',
          price: 1500,
          currency: 'KES',
          image_url: 'https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?w=400',
          is_available: true,
        },
        {
          room_id: hotelId,
          name: 'Grilled Chicken Sandwich',
          description: 'Tender grilled chicken with fresh vegetables on artisan bread.',
          category: 'food',
          price: 1200,
          currency: 'KES',
          image_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
          is_available: true,
        },
        {
          room_id: hotelId,
          name: 'Kenyan Craft Beer',
          description: 'Local craft beer selection.',
          category: 'beverage',
          price: 800,
          currency: 'KES',
          image_url: 'https://images.unsplash.com/photo-1535958636474-b021ee887b13?w=400',
          is_available: true,
        },
      ],
    });
    log(`  ✅  Room service menu seeded (3 items)`);
  }

  // ── Minibar Items ───────────────────────────────────────────────────────────
  const existingMinibar = await prisma.minibarItem.findMany({ where: { room_id: hotelId } });
  if (existingMinibar.length === 0) {
    await prisma.minibarItem.createMany({
      data: [
        { room_id: hotelId, name: 'Mineral Water 500ml', price: 200, currency: 'KES', quantity: 4, category: 'beverage' },
        { room_id: hotelId, name: 'Soft Drink (Coke/Fanta)', price: 300, currency: 'KES', quantity: 3, category: 'beverage' },
        { room_id: hotelId, name: 'Mixed Nuts', price: 500, currency: 'KES', quantity: 2, category: 'snack' },
        { room_id: hotelId, name: 'Chocolate Bar', price: 250, currency: 'KES', quantity: 3, category: 'snack' },
      ],
    });
    log(`  ✅  Minibar items seeded`);
  }

  // ── Housekeeping Schedule ────────────────────────────────────────────────────
  const existingHK = await prisma.housekeepingSchedule.findMany({ where: { room_id: hotelId } });
  if (existingHK.length === 0) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    await prisma.housekeepingSchedule.createMany({
      data: [
        { room_id: hotelId, scheduled_date: tomorrow, shift: 'morning', status: 'scheduled' },
        {
          room_id: hotelId,
          scheduled_date: new Date(tomorrow.getTime() + 86400000),
          shift: 'afternoon',
          status: 'scheduled',
        },
      ],
    });
    log(`  ✅  Housekeeping schedule seeded`);
  }

  log(`  ✅  Hotel property seeded (id=${hotelId})`);
  return hotelId;
}

// ── Phase 5: Subscriptions ────────────────────────────────────────────────────
async function seedSubscriptions(hostPremiumId: number, clientPremiumId: number) {
  // Ensure premium plan exists
  let premiumPlan = await prisma.plan.findFirst({ where: { name: 'Premium' } });
  if (!premiumPlan) {
    premiumPlan = await prisma.plan.create({
      data: {
        name: 'Premium',
        type: 'HOST',
        price: 2999,
        currency: 'KES',
        interval: 'monthly',
        description: 'Full-featured host plan with room service, analytics, and priority support.',
        trial_days: 14,
        is_active: true,
      },
    });
  }

  // Free plan for basic users
  let freePlan = await prisma.plan.findFirst({ where: { name: 'Free' } });
  if (!freePlan) {
    freePlan = await prisma.plan.create({
      data: {
        name: 'Free',
        type: 'HOST',
        price: 0,
        currency: 'KES',
        interval: 'monthly',
        description: 'Basic host plan. List up to 1 property.',
        trial_days: 0,
        is_active: true,
      },
    });
  }

  const endOfYear = new Date();
  endOfYear.setFullYear(endOfYear.getFullYear() + 1);

  // Host premium subscription
  const existingHostSub = await prisma.subscription.findFirst({
    where: { user_id: hostPremiumId, status: 'active' },
  });
  if (!existingHostSub) {
    await prisma.subscription.create({
      data: {
        user_id: hostPremiumId,
        plan_id: premiumPlan.id,
        status: 'active',
        current_period_start: new Date(),
        current_period_end: endOfYear,
      },
    });
    log('  ✅  Premium subscription seeded for host.premium');
  }

  // Client premium subscription (if applicable plan exists for clients)
  const existingClientSub = await prisma.subscription.findFirst({
    where: { user_id: clientPremiumId, status: 'active' },
  });
  if (!existingClientSub) {
    await prisma.subscription.create({
      data: {
        user_id: clientPremiumId,
        plan_id: premiumPlan.id,
        status: 'active',
        current_period_start: new Date(),
        current_period_end: endOfYear,
      },
    });
    log('  ✅  Premium subscription seeded for client.premium');
  }
}

// ── Phase 6: Bookings ─────────────────────────────────────────────────────────
async function seedBookings(
  clientDevId: number,
  clientPremiumId: number,
  standardRoomId: number,
  hotelId: number
) {
  const checkIn  = new Date();
  checkIn.setDate(checkIn.getDate() + 3);
  const checkOut = new Date();
  checkOut.setDate(checkOut.getDate() + 6);

  // Booking 1: client.dev → standard room
  const existingB1 = await prisma.booking.findFirst({
    where: { user_id: clientDevId, room_id: standardRoomId },
  });
  if (!existingB1) {
    const b1 = await prisma.booking.create({
      data: {
        user_id: clientDevId,
        room_id: standardRoomId,
        check_in: checkIn,
        check_out: checkOut,
        status: BookingStatus.confirmed,
        total_amount: 15000,
        currency: 'KES',
      },
    });

    await prisma.payment.create({
      data: {
        booking_id: b1.id,
        provider: 'mpesa',
        mpesa_transaction_id: `DEV${Date.now()}A`,
        amount: 15000,
        currency: 'KES',
        status: PaymentStatus.paid,
        paid_at: new Date(),
      },
    });

    log(`  ✅  Booking #${b1.id} (client.dev → standard room) seeded`);
  }

  // Booking 2: client.premium → hotel
  const checkIn2  = new Date();
  checkIn2.setDate(checkIn2.getDate() + 7);
  const checkOut2 = new Date();
  checkOut2.setDate(checkOut2.getDate() + 10);

  const existingB2 = await prisma.booking.findFirst({
    where: { user_id: clientPremiumId, room_id: hotelId },
  });
  if (!existingB2) {
    const b2 = await prisma.booking.create({
      data: {
        user_id: clientPremiumId,
        room_id: hotelId,
        check_in: checkIn2,
        check_out: checkOut2,
        status: BookingStatus.confirmed,
        total_amount: 75000,
        currency: 'KES',
      },
    });

    await prisma.payment.create({
      data: {
        booking_id: b2.id,
        provider: 'mpesa',
        mpesa_transaction_id: `DEV${Date.now()}B`,
        amount: 75000,
        currency: 'KES',
        status: PaymentStatus.paid,
        paid_at: new Date(),
      },
    });

    // Seed a room service order for client.premium booking
    const menuItem = await prisma.roomMenuItem.findFirst({ where: { room_id: hotelId } });
    if (menuItem) {
      const order = await prisma.roomServiceOrder.create({
        data: {
          booking_id: b2.id,
          guest_user_id: clientPremiumId,
          status: 'pending',
          notes: 'Please deliver by 8am',
          total_amount: menuItem.price,
          currency: menuItem.currency,
        },
      });

      await prisma.roomServiceOrderItem.create({
        data: {
          order_id: order.id,
          menu_item_id: menuItem.id,
          quantity: 1,
          unit_price: menuItem.price,
        },
      });
      log(`  ✅  Room service order seeded for client.premium booking`);
    }

    log(`  ✅  Booking #${b2.id} (client.premium → hotel) seeded`);
  }
}

// ── Phase 7: Notifications ───────────────────────────────────────────────────
async function seedNotifications(clientDevId: number, clientPremiumId: number, hostDevId: number) {
  const existing = await prisma.notification.count({ where: { user_id: clientDevId } });
  if (existing > 0) {
    log('  ⏭  Notifications already seeded, skipping.');
    return;
  }

  const notifications = [
    { user_id: clientDevId, type: 'booking', title: 'Booking Confirmed', message: 'Your booking at Cozy Nairobi Studio has been confirmed for next week.', redirect_url: '/my-bookings' },
    { user_id: clientDevId, type: 'payment', title: 'Payment Received', message: 'Payment of KES 15,000 has been processed successfully.', redirect_url: '/my-bookings' },
    { user_id: clientDevId, type: 'message', title: 'New Message from Host Dev', message: 'Welcome! Let me know if you have any questions about your stay.', redirect_url: '/messaging' },
    { user_id: clientDevId, type: 'system', title: 'Welcome to Mira', message: 'Your account has been verified. Start exploring amazing stays!', redirect_url: '/explore' },
    { user_id: clientDevId, type: 'promotion', title: 'Weekend Special', message: 'Get 15% off your next booking this weekend. Use code WEEKEND15.', redirect_url: '/explore' },
    { user_id: clientPremiumId, type: 'booking', title: 'Booking Confirmed', message: 'Your booking at Mira Grand Hotel & Suites has been confirmed.', redirect_url: '/my-bookings' },
    { user_id: clientPremiumId, type: 'review', title: 'Leave a Review', message: 'How was your stay? Share your experience with the community.', redirect_url: '/reviews' },
    { user_id: hostDevId, type: 'booking', title: 'New Booking Request', message: 'Client Dev has booked your Cozy Nairobi Studio.', redirect_url: '/admin/bookings' },
    { user_id: hostDevId, type: 'payment', title: 'Payout Processed', message: 'KES 13,500 has been transferred to your account.', redirect_url: '/admin/payments' },
    { user_id: hostDevId, type: 'review', title: 'New Review', message: 'Client Dev left a 5-star review for Cozy Nairobi Studio.', redirect_url: '/admin/reviews' },
  ];

  for (const n of notifications) {
    await prisma.notification.create({ data: n });
  }
  log(`  ✅  ${notifications.length} notifications seeded`);
}

// ── Phase 8: Reviews ─────────────────────────────────────────────────────────
async function seedReviews(clientDevId: number, clientPremiumId: number, standardRoomId: number, hotelId: number) {
  const existing = await prisma.review.count({ where: { user_id: clientDevId } });
  if (existing > 0) {
    log('  ⏭  Reviews already seeded, skipping.');
    return;
  }

  // Need a completed booking for the review
  const booking1 = await prisma.booking.findFirst({ where: { user_id: clientDevId, room_id: standardRoomId } });
  if (booking1) {
    await prisma.review.create({
      data: {
        user_id: clientDevId,
        room_id: standardRoomId,
        booking_id: booking1.id,
        rating: 5,
        comment: 'Amazing studio! Very clean, great location in Westlands. The host was super responsive and helpful. Would definitely stay again.',
        is_visible: true,
        is_detailed: true,
      } as any,
    });

    // Update room stats
    await prisma.room.update({
      where: { id: standardRoomId },
      data: { avg_rating: 5.0, review_count: 1 },
    });
    log('  ✅  Review seeded for standard room');
  }

  const booking2 = await prisma.booking.findFirst({ where: { user_id: clientPremiumId, room_id: hotelId } });
  if (booking2) {
    const review = await prisma.review.create({
      data: {
        user_id: clientPremiumId,
        room_id: hotelId,
        booking_id: booking2.id,
        rating: 4,
        comment: 'Excellent hotel experience. The room service was top-notch and the staff were very professional. Only minor issue was the WiFi speed.',
        is_visible: true,
        is_detailed: true,
      } as any,
    });

    // Host reply
    const hotelRoom = await prisma.room.findUnique({ where: { id: hotelId }, select: { owner_id: true } });
    if (hotelRoom) {
      await prisma.hostReply.create({
        data: {
          review_id: review.id,
          host_id: hotelRoom.owner_id,
          content: 'Thank you for your kind words! We apologize about the WiFi — we have since upgraded our infrastructure. Hope to welcome you back soon!',
          updated_at: new Date(),
        },
      });
    }

    await prisma.room.update({
      where: { id: hotelId },
      data: { avg_rating: 4.0, review_count: 1 },
    });
    log('  ✅  Review + host reply seeded for hotel');
  }
}

// ── Phase 9: Conversations & Messages ────────────────────────────────────────
async function seedConversations(clientDevId: number, hostDevId: number) {
  const user1_id = Math.min(clientDevId, hostDevId);
  const user2_id = Math.max(clientDevId, hostDevId);

  const existing = await prisma.conversation.findFirst({
    where: { user1_id, user2_id },
  });
  if (existing) {
    log('  ⏭  Conversations already seeded, skipping.');
    return;
  }

  const conversation = await prisma.conversation.create({
    data: { user1_id, user2_id, last_message_at: new Date() },
  });

  const messages = [
    { conversation_id: conversation.id, sender_id: hostDevId, receiver_id: clientDevId, content: 'Hi! Welcome to Cozy Nairobi Studio. Let me know if you have any questions about your upcoming stay.', is_read: true },
    { conversation_id: conversation.id, sender_id: clientDevId, receiver_id: hostDevId, content: 'Thanks! We\'re really excited. Is there parking available nearby?', is_read: true },
    { conversation_id: conversation.id, sender_id: hostDevId, receiver_id: clientDevId, content: 'Yes! There\'s secure underground parking in the building. I\'ll send you the access code before check-in.', is_read: true },
    { conversation_id: conversation.id, sender_id: clientDevId, receiver_id: hostDevId, content: 'Perfect, that\'s great to know. Also, are there any good restaurants within walking distance?', is_read: true },
    { conversation_id: conversation.id, sender_id: hostDevId, receiver_id: clientDevId, content: 'Absolutely! There\'s a fantastic Ethiopian restaurant called "Habesha" just 2 minutes walk, and "Java House" for coffee. I\'ll share my local guide when you arrive.', is_read: false },
  ];

  for (const msg of messages) {
    await prisma.message.create({ data: msg });
  }
  log(`  ✅  Conversation with ${messages.length} messages seeded`);
}

// ── Phase 10: Saved Rooms ────────────────────────────────────────────────────
async function seedSavedRooms(clientDevId: number, standardRoomId: number, hotelId: number) {
  const existing = await prisma.savedRoom.count({ where: { user_id: clientDevId } });
  if (existing > 0) {
    log('  ⏭  Saved rooms already seeded, skipping.');
    return;
  }

  await prisma.savedRoom.createMany({
    data: [
      { user_id: clientDevId, room_id: standardRoomId },
      { user_id: clientDevId, room_id: hotelId },
    ],
    skipDuplicates: true,
  });
  log('  ✅  Saved rooms seeded');
}

// ── Phase 11: Write credentials file ─────────────────────────────────────────
async function writeCredentialsFile(twoFAInfo: Record<string, { secret: string; otpAuthUrl: string; backupCodes: string[] }>) {
  const rootDir = path.resolve(__dirname, '../../../');
  const credFile = path.join(rootDir, 'SECURE_DEV_CREDENTIALS.md');

  const content = `# SECURE DEV CREDENTIALS
> **GITIGNORED — DO NOT COMMIT. Rotate before production.**
> Generated: ${new Date().toISOString()}

## ⚠️  Safety
- These credentials are for development/testing ONLY.
- All seeded passwords must be rotated before production.
- Dev OTP bypass (OTP \`${DEV_OTP}\`) must be disabled in staging/prod.
- This file is listed in \`.gitignore\`.

---

## Seed Accounts

| Role | Email | Password | Phone | OTP (dev) |
|------|-------|----------|-------|-----------|
| SUPER_ADMIN | \`admin@bnb.app\` | \`Admin@12345\` | — | — |
| GATEKEEPER | \`gatekeeper@bnb.app\` | \`Gatekeeper@12345\` | — | — |
| HOST (dev) | \`host.dev@bnb.app\` | \`Host@12345\` | \`${DEV_PHONE_HOST}\` | \`${DEV_OTP}\` |
| HOST (premium) | \`host.premium@bnb.app\` | \`HostPremium@12345\` | — | — |
| CLIENT (dev) | \`client.dev@bnb.app\` | \`Client@12345\` | \`${DEV_PHONE_CLIENT}\` | \`${DEV_OTP}\` |
| CLIENT (premium) | \`client.premium@bnb.app\` | \`ClientPremium@12345\` | — | — |

---

## 2FA Secrets (TOTP)

${Object.entries(twoFAInfo).map(([email, info]) => `### ${email}
- **TOTP Secret (Base32):** \`${info.secret}\`
- **OTP Auth URL:** \`${info.otpAuthUrl}\`
- **Backup Codes (one-time, store safely):**
${info.backupCodes.map(c => `  - \`${c}\``).join('\n')}
`).join('\n')}

---

## Dev Phone OTP
- Phone \`${DEV_PHONE_CLIENT}\` → OTP always \`${DEV_OTP}\` in dev mode
- Phone \`${DEV_PHONE_HOST}\` → OTP always \`${DEV_OTP}\` in dev mode

To disable dev OTP bypass in staging/prod, set \`DEV_OTP_BYPASS=false\` in env.

---

## Test Data Summary
- Standard property owned by \`host.dev@bnb.app\`
- Hotel + room types (Standard, Deluxe) + room service menu owned by \`host.premium@bnb.app\`
- Booking: \`client.dev@bnb.app\` → standard room (status: confirmed)
- Booking: \`client.premium@bnb.app\` → hotel (status: confirmed, includes room service order)

---

## How to Reset a Password
\`\`\`bash
# Via npm script:
cd bnb-backend
NODE_ENV=development npx tsx scripts/reset-password.ts --email user@example.com --password NewPass@123

# Via SQL (generate hash first with the script above, then):
UPDATE users SET password_hash = '<bcrypt_hash>', updated_at = now() WHERE email = 'user@example.com';
\`\`\`

## How to Revoke All Sessions
\`\`\`sql
DELETE FROM refresh_tokens WHERE user_id = (SELECT id FROM users WHERE email = 'user@example.com');
\`\`\`
`;

  fs.writeFileSync(credFile, content, 'utf8');
  log(`  ✅  SECURE_DEV_CREDENTIALS.md written to ${credFile}`);
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n╔══════════════════════════════════════════════════════════╗');
  console.log('║           MIRA PLATFORM — DEV SEED SCRIPT               ║');
  console.log('╚══════════════════════════════════════════════════════════╝');

  await guardEnvironment();

  // Phase 2: Optionally clear data
  await clearDevData();

  // Phase 3: Upsert seed users
  section('SEEDING USERS');
  const users: Record<string, number> = {};
  for (const [key, cfg] of Object.entries(SEED_USERS)) {
    const { id } = await upsertUser(cfg);
    users[key] = id;
    log(`✅  ${cfg.role} seeded → ${cfg.email} (id=${id})`);
  }

  // Phase 3b: Enroll 2FA for SUPER_ADMIN and GATEKEEPER
  section('ENROLLING 2FA');
  const twoFAInfo: Record<string, { secret: string; otpAuthUrl: string; backupCodes: string[] }> = {};

  for (const key of ['SUPER_ADMIN', 'GATEKEEPER'] as const) {
    const cfg = SEED_USERS[key];
    const info = await enroll2FA(users[key], cfg.email);
    twoFAInfo[cfg.email] = { secret: info.secret, otpAuthUrl: info.otpAuthUrl, backupCodes: info.backupCodesPlain };
    log(`✅  2FA enrolled for ${cfg.email}`);
    log(`    Secret: ${info.secret}`);
    log(`    Backup codes: ${info.backupCodesPlain.join(', ')}`);
  }

  // Phase 4: Properties
  section('SEEDING PROPERTIES');
  const standardRoomId = await seedStandardProperty(users['HOST_DEV']);
  const hotelId        = await seedHotelProperty(users['HOST_PREMIUM']);

  // Phase 5: Subscriptions
  section('SEEDING SUBSCRIPTIONS');
  await seedSubscriptions(users['HOST_PREMIUM'], users['CLIENT_PREMIUM']);

  // Phase 6: Bookings
  section('SEEDING BOOKINGS');
  await seedBookings(users['CLIENT_DEV'], users['CLIENT_PREMIUM'], standardRoomId, hotelId);

  // Phase 7: Notifications
  section('SEEDING NOTIFICATIONS');
  await seedNotifications(users['CLIENT_DEV'], users['CLIENT_PREMIUM'], users['HOST_DEV']);

  // Phase 8: Reviews
  section('SEEDING REVIEWS');
  await seedReviews(users['CLIENT_DEV'], users['CLIENT_PREMIUM'], standardRoomId, hotelId);

  // Phase 9: Conversations
  section('SEEDING CONVERSATIONS');
  await seedConversations(users['CLIENT_DEV'], users['HOST_DEV']);

  // Phase 10: Saved Rooms
  section('SEEDING SAVED ROOMS');
  await seedSavedRooms(users['CLIENT_DEV'], standardRoomId, hotelId);

  // Phase 11: Write credentials file
  section('WRITING CREDENTIALS FILE');
  await writeCredentialsFile(twoFAInfo);

  // Final summary
  section('✅  SEED COMPLETE');
  console.log('\n  One-time credential display (also saved to SECURE_DEV_CREDENTIALS.md):');
  console.log('\n  ┌─────────────────────────────────────────────────────────┐');
  for (const [, cfg] of Object.entries(SEED_USERS)) {
    const phone = (cfg as any).phone ? `  Phone: ${(cfg as any).phone}` : '';
    console.log(`  │  ${cfg.role.padEnd(15)} ${cfg.email.padEnd(30)} ${cfg.password}`);
    if (phone) console.log(`  │  ${' '.repeat(15)} ${phone}`);
  }
  console.log('  └─────────────────────────────────────────────────────────┘');
  console.log('\n  Dev OTP for phone numbers above: 123456');
  console.log('\n  ⚠️  Rotate ALL passwords before going to production!\n');
}

main()
  .catch(e => {
    console.error('\n❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
