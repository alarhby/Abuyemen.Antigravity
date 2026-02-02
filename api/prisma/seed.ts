import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const sources = [
    {
      name: 'يمن برس',
      url: 'http://yemen-press.net/rss.xml',
    },
    {
      name: 'المشهد اليمني',
      url: 'https://www.almashhad-alyemeni.com/feed',
    },
    {
      name: 'وكالة خبر للقبايل',
      url: 'https://khabaragency.net/rss.php',
    }
  ];

  for (const source of sources) {
    await prisma.newsSource.upsert({
      where: { url: source.url },
      update: { name: source.name },
      create: {
        name: source.name,
        url: source.url,
        isActive: true,
      },
    });
  }

  console.log('Seed successful: Updated news sources added.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
