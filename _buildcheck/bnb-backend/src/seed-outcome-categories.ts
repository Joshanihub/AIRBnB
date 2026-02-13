import prisma from './config/db.js';

async function main() {
  console.log('Seeding Outcome Categories...');

  const categories = [
    { name: 'utilities', label: 'Utilities', icon: '⚡' },
    { name: 'maintenance', label: 'Maintenance & Repairs', icon: '🔧' },
    { name: 'cleaning', label: 'Cleaning Services', icon: '🧹' },
    { name: 'marketing', label: 'Marketing & Advertising', icon: '📢' },
    { name: 'insurance', label: 'Insurance', icon: '🛡️' },
    { name: 'supplies', label: 'Office Supplies', icon: '📎' },
    { name: 'transportation', label: 'Transportation', icon: '🚗' },
    { name: 'professional_services', label: 'Professional Services', icon: '👔' },
    { name: 'equipment', label: 'Equipment & Tools', icon: '🛠️' },
    { name: 'software', label: 'Software & Subscriptions', icon: '💻' },
    { name: 'taxes', label: 'Taxes & Licenses', icon: '📋' },
    { name: 'miscellaneous', label: 'Miscellaneous', icon: '📦' }
  ];

  for (const category of categories) {
    await prisma.outcomeCategory.upsert({
      where: { name: category.name },
      update: { label: category.label, icon: category.icon },
      create: {
        name: category.name,
        label: category.label,
        icon: category.icon,
        is_active: true
      }
    });
  }

  console.log('Outcome categories seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
