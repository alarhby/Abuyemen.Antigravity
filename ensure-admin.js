
const { PrismaClient } = require('@prisma/client');
require('dotenv').config({ path: 'api/.env' });

const prisma = new PrismaClient();

async function createAdmin() {
  const adminEmail = 'admin@abuyemen.app';
  const adminPassword = 'admin-password'; // The user should change this later
  const adminName = 'أبو يمن (مشرف)';
  const adminId = '9ded5175-3cd5-4efe-8c22-33ac6f9f0110';

  try {
    // Check if role exists
    let adminRole = await prisma.role.findUnique({
      where: { name: 'admin' }
    });

    if (!adminRole) {
      adminRole = await prisma.role.create({
        data: {
          name: 'admin',
          description: 'Full system access',
          modules: ['USERS', 'NEWS', 'SHEIN', 'ADS', 'RAREEQ', 'MUEAQIB', 'PROMOTIONS', 'STATS']
        }
      });
      console.log('✅ Admin role created');
    }

    const user = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        password: adminPassword,
        role: 'admin',
        roleId: adminRole.id
      },
      create: {
        id: adminId,
        email: adminEmail,
        password: adminPassword,
        name: adminName,
        role: 'admin',
        roleId: adminRole.id,
        phone: '+966500000000'
      }
    });

    console.log('✅ Admin user ensured:');
    console.log(`Email: ${user.email}`);
    console.log(`Password: ${adminPassword}`);
    console.log(`ID: ${user.id}`);
  } catch (error) {
    console.error('❌ Error creating admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
