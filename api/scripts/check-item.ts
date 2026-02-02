
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkItems() {
  const url = 'https://anbaaden.net/news/112918/';
  const item = await prisma.newsItem.findUnique({
    where: { url },
    include: { source: true }
  });
  console.log('Item:', JSON.stringify(item, null, 2));
}

checkItems()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
