const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Safe, additive starter catalog. Existing rows and admin-managed prices are
// never deleted or overwritten. This script is not run during deploy/build.
async function ensureMilkProduct(name, pricePerLitre) {
  const existing = await prisma.milkProduct.findFirst({ where: { name } });
  if (existing) return;

  await prisma.milkProduct.create({ data: { name, pricePerLitre, active: true } });
}

async function main() {
  await ensureMilkProduct('Desi Cow Milk', 62);
  await ensureMilkProduct('A2 Gir Cow Milk', 85);
  console.log('Starter milk catalog is present. Existing records were left unchanged.');
}

main()
  .catch((error) => {
    console.error('Database seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
