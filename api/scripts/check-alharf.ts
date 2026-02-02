
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
async function main() {
  const source = await prisma.newsSource.findFirst({
    where: { name: { contains: 'الحرف' } }
  });
  if (source) {
    console.log(`Source Found: ${source.name}, ID: ${source.id}, isActive: ${source.isActive}`);
  } else {
    console.log('Source not found');
  }
}
main().catch(console.error).finally(() => prisma.$disconnect());
