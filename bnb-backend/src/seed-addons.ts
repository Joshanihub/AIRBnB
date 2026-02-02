import prisma from './config/db';

async function main() {
  console.log('Seeding Add-Ons...');

  const addons = [
    {
      code: 'TEAM_EXPANSION',
      name: 'Team Expansion',
      description: 'Add up to 10 additional managers to your assets.',
      price: 5.0,
      currency: 'USD',
      interval: 'monthly'
    },
    {
      code: 'PREMIUM_INSURANCE',
      name: 'Premium Insurance',
      description: 'Extra liability coverage for high-end properties.',
      price: 1.5,
      currency: 'USD',
      interval: 'per_booking'
    },
    {
      code: 'SPOTLIGHT_BOOST',
      name: 'Spotlight Boost',
      description: 'Keep your listing in top 5 search results.',
      price: 10.0,
      currency: 'USD',
      interval: 'weekly'
    }
  ];

  for (const addon of addons) {
    await prisma.addOn.upsert({
      where: { code: addon.code },
      update: addon,
      create: addon,
    });
  }

  console.log('Add-Ons seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
