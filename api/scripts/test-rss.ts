
import Parser from 'rss-parser';

const parser = new Parser();

async function testRss() {
  const url = 'http://anbaaden.net/rss/main/';
  console.log('Fetching URL:', url);
  try {
    const feed = await parser.parseURL(url);
    console.log('Feed Title:', feed.title);
    console.log('Items Count:', feed.items.length);
    if (feed.items.length > 0) {
      console.log('First Item Title:', feed.items[0].title);
      console.log('First Item Link:', feed.items[0].link);
    }
  } catch (err) {
    console.error('Error fetching/parsing RSS:', err);
  }
}

testRss();
