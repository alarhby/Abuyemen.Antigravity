
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function findOrphans() {
  const items = await prisma.newsItem.findMany({
    include: { source: true },
    take: 20
  });
  
  items.forEach(item => {
    console.log(`Item: ${item.title}, SourceID: ${item.sourceId}, HasSource: ${!!item.source}`);
  });
}

findOrphans()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
