import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const sources = await prisma.newsSource.findMany({
    where: { isActive: true },
    include: {
      _count: {
        select: { items: true }
      }
    },
    orderBy: {
      items: {
        _count: 'desc'
      }
    }
  });

  console.log('Active Sources:');
  sources.forEach(source => {
    console.log(`- ${source.name}: ${source._count.items} news items`);
  });
  
  console.log(`\nTotal: ${sources.length} sources`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
