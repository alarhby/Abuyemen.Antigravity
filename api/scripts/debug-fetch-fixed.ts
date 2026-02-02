
import { PrismaClient } from '@prisma/client';
import Parser from 'rss-parser';
import * as crypto from 'crypto';

const prisma = new PrismaClient();
const parser = new Parser();

async function debugFetch() {
  const sourceId = '35c3f91c-6edb-4ca8-96ff-fafccf0159a5';
  const source = await prisma.newsSource.findUnique({ where: { id: sourceId } });
  
  if (!source) {
    console.error('Source not found');
    return;
  }
  
  console.log('Testing fetch for source:', source.name);
  console.log('URL:', source.url);
  
  try {
    const res = await fetch(source.url);
    const xml = await res.text();
    console.log('XML Length:', xml.length);
    
    const feed = await parser.parseString(xml);
    console.log('Found items in feed:', feed.items.length);
    
    const urls = feed.items.map(item => item.link || source.url).filter(Boolean);
    const existingItems = await prisma.newsItem.findMany({
      where: { url: { in: urls as string[] } },
      select: { url: true }
    });
    const existingUrls = new Set(existingItems.map(i => i.url));
    console.log('Existing items in DB:', existingUrls.size);

    let count = 0;
    for (const item of feed.items) {
      const link = item.link || source.url;
      if (!link || existingUrls.has(link)) continue;
      
      try {
        await prisma.newsItem.create({
          data: {
            sourceId: source.id,
            title: (item.title || 'No Title').trim(),
            summary: item.contentSnippet || (item.title || ''),
            content: item.content || item.contentSnippet || (item.title || ''),
            url: link,
            imageUrl: source.logoUrl,
            publishedAt: new Date(item.pubDate || item.isoDate || Date.now()),
            isBreaking: false,
            viewCount: 0,
          }
        });
        count++;
      } catch (e: any) {
        console.error('Failed to save item:', item.title, e.message);
      }
    }
    
    console.log('Successfully saved items:', count);
    
  } catch (err) {
    console.error('Fetch Failed with error:', err);
  } finally {
    await prisma.$disconnect();
  }
}

debugFetch();
