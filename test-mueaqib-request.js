// Test creating a Mueaqib request
const API_URL = 'http://localhost:3001';
const USER_ID = 'df38c1e5-c902-4c12-93b6-8c3f60b81028';
const SERVICE_ID = '47d50b4a-65c6-47f4-bb50-ba296c81243b';

async function testCreateRequest() {
  try {
    console.log('🧪 Testing Mueaqib request creation...');
    console.log('User ID:', USER_ID);
    console.log('Service ID:', SERVICE_ID);
    
    const response = await fetch(`${API_URL}/mueaqib/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': USER_ID
      },
      body: JSON.stringify({
        serviceId: SERVICE_ID,
        description: 'Test request from script',
        attachments: []
      })
    });

    console.log('\n📊 Response Status:', response.status);
    console.log('Response OK:', response.ok);
    
    const text = await response.text();
    console.log('\n📄 Response Body:');
    
    try {
      const json = JSON.parse(text);
      console.log(JSON.stringify(json, null, 2));
    } catch {
      console.log(text);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testCreateRequest();
