const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
require('dotenv').config();

const prisma = new PrismaClient();

const seedData = async () => {
  try {
    console.log('🌱 Starting comprehensive database seed...');

    // Clear existing data (in development mode only) - in correct order due to foreign keys
    if (process.env.NODE_ENV !== 'production') {
      await prisma.invoice.deleteMany();
      await prisma.payment.deleteMany();
      await prisma.booking.deleteMany();
      await prisma.review.deleteMany();
      await prisma.notification.deleteMany();
      await prisma.expense.deleteMany();
      await prisma.room.deleteMany();
      await prisma.service.deleteMany();
      await prisma.user.deleteMany();
    }

    // 1. Create services first
    const services = await Promise.all([
      prisma.service.upsert({ where: { name: 'WiFi' }, update: {}, create: { name: 'WiFi' } }),
      prisma.service.upsert({ where: { name: 'Parking' }, update: {}, create: { name: 'Parking' } }),
      prisma.service.upsert({ where: { name: 'Pool' }, update: {}, create: { name: 'Pool' } }),
      prisma.service.upsert({ where: { name: 'Gym' }, update: {}, create: { name: 'Gym' } }),
      prisma.service.upsert({ where: { name: 'Air Conditioning' }, update: {}, create: { name: 'Air Conditioning' } }),
      prisma.service.upsert({ where: { name: 'Kitchen' }, update: {}, create: { name: 'Kitchen' } }),
      prisma.service.upsert({ where: { name: 'Security' }, update: {}, create: { name: 'Security' } }),
      prisma.service.upsert({ where: { name: 'Laundry' }, update: {}, create: { name: 'Laundry' } }),
    ]);

    // 2. MASTER ADMIN
    const adminPasswordHash = await bcrypt.hash('BnbAdmin2024!', 12);
    const admin = await prisma.user.upsert({
      where: { email: 'admin@bnb.com' },
      update: {},
      create: {
        name: 'System Administrator',
        email: 'admin@bnb.com',
        phone: '+254700000000',
        password_hash: adminPasswordHash,
        role: 'admin',
        business_name: 'AIRBnB Management'
      }
    });

    // 3. MASTER CLIENT
    const clientPasswordHash = await bcrypt.hash('BnbClient2024!', 12);
    const client = await prisma.user.upsert({
      where: { email: 'client@bnb.com' },
      update: {},
      create: {
        name: 'John Guest',
        email: 'client@bnb.com',
        phone: '+254711111111',
        password_hash: clientPasswordHash,
        role: 'client'
      }
    });

    // 4. PROPERTY OWNER
    const ownerPasswordHash = await bcrypt.hash('BnbOwner2024!', 12);
    const owner = await prisma.user.upsert({
      where: { email: 'owner@bnb.com' },
      update: {},
      create: {
        name: 'Property Owner',
        email: 'owner@bnb.com',
        phone: '+254722222222',
        password_hash: ownerPasswordHash,
        role: 'client',
        business_name: 'Luxury Stays Ltd',
        business_phone: '+254722222222',
        payout_preference: 'mpesa',
        bank_account_number: '1234567890'
      }
    });

    // 5. Create sample rooms with images (services added separately)
    const rooms = await Promise.all([
      prisma.room.create({
        data: {
          owner_id: owner.id,
          name: 'Luxury Ocean Suite',
          description: 'A beautiful suite overlooking the ocean with a private balcony, modern amenities, and stunning sunset views. Perfect for romantic getaways.',
          price_per_night: 15000,
          capacity: 2,
          is_active: true,
          is_published: true,
          published_at: new Date(),
          latitude: -1.2921,
          longitude: 36.8219,
          address: 'Nairobi Coast Road, Nairobi',
          images: {
            create: [
              { image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427', is_primary: true },
              { image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b', is_primary: false },
              { image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945', is_primary: false },
            ]
          }
        }
      }),
      prisma.room.create({
        data: {
          owner_id: owner.id,
          name: 'Mountain View Cabin',
          description: 'Cozy cabin in the woods with a stunning mountain view, fireplace, and complete kitchen. Ideal for nature lovers.',
          price_per_night: 12000,
          capacity: 4,
          is_active: true,
          is_published: true,
          published_at: new Date(),
          latitude: -1.3021,
          longitude: 36.8319,
          address: 'Ngong Hills, Nairobi',
          images: {
            create: [
              { image_url: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233', is_primary: true },
              { image_url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4', is_primary: false },
            ]
          }
        }
      }),
      prisma.room.create({
        data: {
          owner_id: owner.id,
          name: 'City Penthouse',
          description: 'Modern penthouse in the heart of the city with panoramic views, rooftop access, and luxury finishes.',
          price_per_night: 20000,
          capacity: 2,
          is_active: true,
          is_published: true,
          published_at: new Date(),
          latitude: -1.2821,
          longitude: 36.8119,
          address: 'Westlands, Nairobi',
          images: {
            create: [
              { image_url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688', is_primary: true },
              { image_url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2', is_primary: false },
            ]
          }
        }
      }),
      prisma.room.create({
        data: {
          owner_id: owner.id,
          name: 'Family Garden Home',
          description: 'Spacious family home with large garden, kids play area, and proximity to schools and shopping centers.',
          price_per_night: 18000,
          capacity: 6,
          is_active: true,
          is_published: true,
          published_at: new Date(),
          latitude: -1.3121,
          longitude: 36.8419,
          address: 'Karen, Nairobi',
          images: {
            create: [
              { image_url: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be', is_primary: true },
              { image_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c', is_primary: false },
            ]
          }
        }
      })
    ]);

    // 6. Create sample bookings
    const bookings = await Promise.all([
      prisma.booking.create({
        data: {
          user_id: client.id,
          room_id: rooms[0].id,
          check_in: new Date('2024-06-01'),
          check_out: new Date('2024-06-05'),
          total_amount: 60000,
          status: 'confirmed'
        }
      }),
      prisma.booking.create({
        data: {
          user_id: client.id,
          room_id: rooms[1].id,
          check_in: new Date('2024-07-10'),
          check_out: new Date('2024-07-12'),
          total_amount: 24000,
          status: 'pending'
        }
      }),
      prisma.booking.create({
        data: {
          user_id: client.id,
          room_id: rooms[2].id,
          check_in: new Date('2024-05-15'),
          check_out: new Date('2024-05-17'),
          total_amount: 40000,
          status: 'checked_out'
        }
      })
    ]);

    // 7. Create payments
    await Promise.all([
      prisma.payment.create({
        data: {
          booking_id: bookings[0].id,
          amount: 60000,
          status: 'paid',
          paid_at: new Date(),
          mpesa_transaction_id: 'MPESA' + Math.random().toString(36).substr(2, 9).toUpperCase()
        }
      }),
      prisma.payment.create({
        data: {
          booking_id: bookings[1].id,
          amount: 24000,
          status: 'pending'
        }
      }),
      prisma.payment.create({
        data: {
          booking_id: bookings[2].id,
          amount: 40000,
          status: 'paid',
          paid_at: new Date(),
          mpesa_transaction_id: 'MPESA' + Math.random().toString(36).substr(2, 9).toUpperCase()
        }
      })
    ]);

    // 8. Create invoices
    await Promise.all([
      prisma.invoice.create({
        data: {
          booking_id: bookings[0].id,
          invoice_number: 'INV-' + Date.now() + '-1'
        }
      }),
      prisma.invoice.create({
        data: {
          booking_id: bookings[1].id,
          invoice_number: 'INV-' + Date.now() + '-2'
        }
      }),
      prisma.invoice.create({
        data: {
          booking_id: bookings[2].id,
          invoice_number: 'INV-' + Date.now() + '-3'
        }
      })
    ]);

    // 9. Create reviews
    await Promise.all([
      prisma.review.create({
        data: {
          booking_id: bookings[0].id,
          user_id: client.id,
          rating: 5,
          comment: 'Amazing place! The view was breathtaking and the host was very accommodating. Will definitely come back!'
        }
      }),
      prisma.review.create({
        data: {
          booking_id: bookings[2].id,
          user_id: client.id,
          rating: 4,
          comment: 'Great location and amenities. The check-in process was smooth and the place was exactly as described.'
        }
      })
    ]);

    // 10. Create sample expenses for owner
    await Promise.all([
      prisma.expense.create({
        data: {
          owner_id: owner.id,
          category: 'Cleaning',
          amount: 5000,
          expense_date: new Date('2024-05-01'),
          notes: 'Linen and room cleaning supplies'
        }
      }),
      prisma.expense.create({
        data: {
          owner_id: owner.id,
          category: 'Maintenance',
          amount: 12000,
          expense_date: new Date('2024-05-10'),
          notes: 'AC repair and servicing'
        }
      }),
      prisma.expense.create({
        data: {
          owner_id: owner.id,
          category: 'Utilities',
          amount: 8000,
          expense_date: new Date('2024-05-15'),
          notes: 'Electricity and water bill'
        }
      }),
      prisma.expense.create({
        data: {
          owner_id: owner.id,
          category: 'Marketing',
          amount: 15000,
          expense_date: new Date('2024-05-20'),
          notes: 'Online advertising and promotion'
        }
      })
    ]);

    // 11. Create notifications
    await Promise.all([
      prisma.notification.create({
        data: {
          user_id: client.id,
          type: 'booking',
          title: 'Booking Confirmed',
          message: 'Your booking for Luxury Ocean Suite has been confirmed! Check your email for details.',
          redirect_url: '/my-bookings'
        }
      }),
      prisma.notification.create({
        data: {
          user_id: owner.id,
          type: 'payment',
          title: 'Payment Received',
          message: 'You have received a payment of KES 60,000 for Luxury Ocean Suite',
          redirect_url: '/admin/payments'
        }
      }),
      prisma.notification.create({
        data: {
          user_id: client.id,
          type: 'review',
          title: 'Review Your Stay',
          message: 'How was your stay at City Penthouse? Share your experience!',
          redirect_url: '/reviews'
        }
      }),
      prisma.notification.create({
        data: {
          user_id: admin.id,
          type: 'system',
          title: 'New Booking',
          message: 'A new booking has been made by John Guest',
          redirect_url: '/admin/bookings'
        }
      })
    ]);

    console.log('\n✅ Database seeded successfully!');
    console.log('\n--- VERIFIED LOGIN CREDENTIALS ---');
    console.log('👤 ADMIN ACCESS:');
    console.log('   Email: admin@bnb.com');
    console.log('   Password: BnbAdmin2024!');
    console.log('--------------------------------');
    console.log('👤 CLIENT ACCESS:');
    console.log('   Email: client@bnb.com');
    console.log('   Password: BnbClient2024!');
    console.log('--------------------------------');
    console.log('👤 OWNER ACCESS:');
    console.log('   Email: owner@bnb.com');
    console.log('   Password: BnbOwner2024!');
    console.log('--------------------------------');
    console.log('📊 Sample Data Created:');
    console.log(`   • ${services.length} Services`);
    console.log(`   • ${rooms.length} Rooms`);
    console.log(`   • ${bookings.length} Bookings`);
    console.log(`   • 4 Payments`);
    console.log(`   • 2 Reviews`);
    console.log(`   • 4 Expenses`);
    console.log(`   • 4 Notifications`);
    
  } catch (err) {
    console.error('❌ Error during seeding:', err.message);
    throw err;
  } finally {
    await prisma.$disconnect();
  }
};

seedData();
