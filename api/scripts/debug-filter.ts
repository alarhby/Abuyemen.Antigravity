
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function debug() {
  try {
    // Check active sources
    const activeSources = await prisma.newsSource.findMany({
      where: { isActive: true },
      select: { id: true, name: true }
    });
    
    console.log('Active Sources:', activeSources.length);
    activeSources.forEach(s => console.log(`  - ${s.name} (${s.id})`));
    
    const activeIds = activeSources.map(s => s.id);
    
    // Check news from disabled source
    const alharfSource = await prisma.newsSource.findFirst({
      where: { name: { contains: 'الحرف' } }
    });
    
    if (alharfSource) {
      console.log(`\nالحرف28 ID: ${alharfSource.id}, isActive: ${alharfSource.isActive}`);
      
      const newsCount = await prisma.newsItem.count({
        where: { sourceId: alharfSource.id }
      });
      console.log(`News from الحرف28: ${newsCount}`);
      
      const isInActiveList = activeIds.includes(alharfSource.id);
      console.log(`Is in active list: ${isInActiveList}`);
    }
    
    // Test the filter
    const filteredNews = await prisma.newsItem.findMany({
      where: { sourceId: { in: activeIds } },
      take: 5,
      include: { source: { select: { name: true } } }
    });
    
    console.log('\nFirst 5 filtered news sources:');
    filteredNews.forEach(n => console.log(`  - ${n.source.name}`));
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debug();
