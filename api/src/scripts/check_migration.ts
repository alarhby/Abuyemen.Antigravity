
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function check() {
  const sources = await prisma.newsSource.count();
  const news = await prisma.newsItem.count();
  const users = await prisma.user.count();
  const tags = await prisma.tag.count();
  const subs = await prisma.pushSubscription.count();
  
  console.log(`Sources: ${sources}`);
  console.log(`News: ${news}`);
  console.log(`Users: ${users}`);
  console.log(`Tags: ${tags}`);
  console.log(`Subs: ${subs}`);
}

check()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
