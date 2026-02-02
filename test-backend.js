
async function test() {
  try {
    const res = await fetch('http://localhost:3001/news/settings');
    console.log('Status:', res.status);
    const text = await res.text();
    console.log('Body:', text);
  } catch (e) {
    console.error('Error:', e);
  }
}
test();
