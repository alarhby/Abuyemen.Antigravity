
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function listUsers() {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, phone: true }
    });
    console.log('👥 Current Users in Database:');
    users.forEach(u => console.log(`- ${u.id}: ${u.name} (${u.phone})`));
    
    const requests = await prisma.mueaqibRequest.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, userId: true, description: true }
    });
    console.log('\n📝 Latest Mueaqib Requests:');
    requests.forEach(r => console.log(`- Request ${r.id} for/by User: ${r.userId} (${r.description})`));

  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

listUsers();
