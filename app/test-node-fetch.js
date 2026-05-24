const fetch = require('node-fetch');

const API_URL = 'http://192.168.8.126:3001';

console.log('Testing API connectivity from Node.js...\n');

fetch(`${API_URL}/news?limit=1`)
  .then(response => {
    console.log('✅ Response Status:', response.status);
    console.log('✅ Response OK:', response.ok);
    return response.json();
  })
  .then(data => {
    console.log('✅ API Response received successfully!');
    console.log(`Found ${data.total} total news items`);
    console.log(`Returned ${data.items?.length || 0} items`);
    if (data.items && data.items[0]) {
      console.log(`\nFirst item title: ${data.items[0].title.substring(0, 50)}...`);
    }
  })
  .catch(error => {
    console.error('❌ Error:', error.message);
    console.error('Error stack:', error.stack);
  });
