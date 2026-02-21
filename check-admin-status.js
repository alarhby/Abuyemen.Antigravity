const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: 'api/.env' });

const prisma = new PrismaClient();
const ADMIN_ID = "9ded5175-3cd5-4efe-8c22-33ac6f9f0110";

async function checkAdmin() {
  try {
    const user = await prisma.user.findUnique({
      where: { id: ADMIN_ID },
      include: { roleData: true }
    });

    if (user) {
      console.log('✅ User found:');
      console.log(`Email: ${user.email}`);
      console.log(`Role: ${user.role}`);
      console.log(`Role Data Name: ${user.roleData?.name}`);
      console.log(`Modules: ${JSON.stringify(user.roleData?.modules || [])}`);
    } else {
      console.log('❌ User not found in database.');
    }
  } catch (error) {
    console.error('❌ Error connecting to database:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAdmin();
