/**
 * Test Push Notification Script
 * 
 * This script triggers a manual broadcast notification to all registered Expo Push Tokens
 * by hitting the local NestJS backend API.
 * 
 * Run it using: node test-push-notification.js
 */

const http = require('http');

const API_PORT = 3001;
const API_HOST = 'localhost';
const API_PATH = '/v1/notifications/broadcast';

const payload = JSON.stringify({
  title: '🚨 تنبيه تجريبي عاجل',
  body: 'هذا إشعار تجريبي فوري للتأكد من عمل نظام التنبيهات بالشكل المطلوب.'
});

const options = {
  hostname: API_HOST,
  port: API_PORT,
  path: API_PATH,
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
    // Pass placeholder user-id for admin auth guard bypass if present
    'X-User-Id': 'admin-tester-bypass'
  }
};

console.log('📡 Sending request to backend broadcast endpoint...');
console.log(`URL: http://${API_HOST}:${API_PORT}${API_PATH}`);
console.log('Payload:', payload);

const req = http.request(options, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log(`\n📬 Response Status: ${res.statusCode} ${res.statusMessage}`);
    try {
      const parsed = JSON.parse(data);
      console.log('Response Body:', JSON.stringify(parsed, null, 2));
      if (res.statusCode === 201 || res.statusCode === 200) {
        console.log('\n✅ Success! Test notification request has been processed by the server.');
        console.log(`Targeted Device Tokens: ${parsed.recipientCount || 0}`);
      } else {
        console.log('\n❌ Failed! Server returned an error.');
      }
    } catch (e) {
      console.log('Raw Response Body:', data);
    }
  });
});

req.on('error', (error) => {
  console.error('\n❌ Network Connection Error:', error.message);
  console.log(`Please make sure your NestJS backend server is running on http://${API_HOST}:${API_PORT}`);
});

req.write(payload);
req.end();
