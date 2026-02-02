
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    const counts = await prisma.sheinStatus.count();
    console.log('SheinStatus count:', counts);
  } catch (e) {
    console.error('Error accessing SheinStatus:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
