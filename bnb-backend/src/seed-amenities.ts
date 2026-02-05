import prisma from './config/db.js';

async function main() {
  console.log('Seeding Amenities...');

  const amenities = [
    'WiFi',
    'Gym',
    'AC',
    'Kitchen',
    'Bar',
    'Pool',
    'Parking',
    'Hot Tub',
    'Fireplace',
    'Washer',
    'Dryer',
    'Dishwasher',
    'Microwave',
    'Coffee Maker',
    'TV',
    'Cable TV',
    'Netflix',
    'Sound System',
    'Balcony',
    'Garden',
    'BBQ Grill',
    'Pet Friendly',
    'Smoking Allowed',
    'Elevator',
    'Wheelchair Accessible'
  ];

  for (const amenity of amenities) {
    await prisma.roomAmenity.upsert({
      where: { name: amenity },
      update: {},
      create: { name: amenity }
    });
  }

  console.log('Amenities seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
