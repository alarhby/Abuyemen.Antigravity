// Test API connectivity from the browser
// Open http://localhost:8081 and run this in the console

console.log('Testing API connectivity...');

const API_URL = 'http://192.168.8.200:3001';

// Test 1: Simple GET request
fetch(`${API_URL}/news?limit=1`)
  .then(response => {
    console.log('✅ Response Status:', response.status);
    return response.json();
  })
  .then(data => {
    console.log('✅ API Response:', data);
    console.log(`Found ${data.total} news items`);
  })
  .catch(error => {
    console.error('❌ Error:', error);
    console.error('Error Type:', error.name);
    console.error('Error Message:', error.message);
    
    // Additional debugging
    if (error.message.includes('Network request failed')) {
      console.error('🔍 Possible causes:');
      console.error('1. API server not accessible from this network');
      console.error('2. Firewall blocking the connection');
      console.error('3. Mixed content policy (HTTPS blocking HTTP)');
      console.error('4. CORS not configured properly');
    }
  });

// Test 2: Check if we can reach the API at all
console.log(`Attempting to connect to: ${API_URL}/news?limit=1`);
