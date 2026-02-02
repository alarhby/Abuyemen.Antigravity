
async function testApi() {
  try {
    const res = await fetch('http://localhost:3001/news');
    if (!res.ok) {
       console.log('API Status:', res.status, res.statusText);
       return;
    }
    const data = await res.json();
    console.log('Data Keys:', Object.keys(data));
    if (data.items) {
      console.log('Items Count:', data.items.length);
      const sources = data.items.map(i => i.source?.name || 'Unknown');
      console.log('Unique Sources:', [...new Set(sources)]);
    } else {
      console.log('No items found in data');
    }
  } catch (err) {
    console.error('Fetch Error:', err.message);
  }
}
testApi();
