const axios = require('axios');
const cheerio = require('cheerio');

async function test() {
  const { data } = await axios.get('https://www.darrabeducation.com/scholarship/zhejiang-university');
  const $ = cheerio.load(data);
  
  const textNodes = [];
  $('*').contents().each((i, el) => {
    if (el.type === 'text') {
      const text = el.data.trim();
      if (text && text.length > 2) textNodes.push(text);
    }
  });

  console.log('--- Text Nodes ---');
  for (let i = 0; i < Math.min(200, textNodes.length); i++) {
     console.log(`[${i}] ${textNodes[i].substring(0, 50)}`);
  }
}

test().catch(console.error);
