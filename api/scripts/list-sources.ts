
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const sources = await prisma.newsSource.findMany({
    select: { id: true, name: true, isActive: true }
  });
  console.log(JSON.stringify(sources, null, 2));
}
main().catch(console.error).finally(() => prisma.$disconnect());
