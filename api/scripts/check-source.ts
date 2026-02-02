
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkSource() {
  const source = await prisma.newsSource.findUnique({
    where: { id: '35c3f91c-6edb-4ca8-96ff-fafccf0159a5' }
  });
  console.log('Source:', JSON.stringify(source, null, 2));
  
  const count = await prisma.newsItem.count({
    where: { sourceId: '35c3f91c-6edb-4ca8-96ff-fafccf0159a5' }
  });
  console.log('News items count:', count);
}

checkSource()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
