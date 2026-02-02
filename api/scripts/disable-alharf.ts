
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkAndDisable() {
  try {
    // Find the source
    const source = await prisma.newsSource.findFirst({
      where: { name: { contains: 'الحرف' } }
    });
    
    if (!source) {
      console.log('Source not found');
      return;
    }
    
    console.log(`Found: ${source.name}`);
    console.log(`Current status: ${source.isActive ? 'ACTIVE' : 'DISABLED'}`);
    
    if (source.isActive) {
      console.log('Disabling source...');
      await prisma.newsSource.update({
        where: { id: source.id },
        data: { isActive: false }
      });
      console.log('✓ Source disabled successfully');
    } else {
      console.log('Source is already disabled');
    }
    
    // Verify
    const updated = await prisma.newsSource.findUnique({
      where: { id: source.id }
    });
    console.log(`Final status: ${updated?.isActive ? 'ACTIVE' : 'DISABLED'}`);
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAndDisable();
