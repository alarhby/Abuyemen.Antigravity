
const fs = require('fs');
const path = require('path');

async function testFullFlow() {
  console.log('🧪 Testing Full Flow: Upload + Create Request');
  
  const API_URL = 'http://localhost:3001';
  const USER_ID = 'df38c1e5-c902-4c12-93b6-8c3f60b81028';
  const SERVICE_ID = '47d50b4a-65c6-47f4-bb50-ba296c81243b';

  try {
    // 1. Upload an image
    console.log('📤 Step 1: Uploading image...');
    const formData = new FormData();
    // Create a dummy file
    const dummyContent = Buffer.from('dummy image content');
    const blob = new Blob([dummyContent], { type: 'image/png' });
    formData.append('image', blob, 'test-image.png');

    const uploadRes = await fetch(`${API_URL}/upload/image`, {
      method: 'POST',
      body: formData
    });
    
    if (!uploadRes.ok) throw new Error(`Upload failed: ${uploadRes.status}`);
    const uploadData = await uploadRes.json();
    console.log('✅ Image uploaded:', uploadData.url);

    // 2. Create Mueaqib request with the uploaded image
    console.log('📝 Step 2: Creating Mueaqib request...');
    const requestRes = await fetch(`${API_URL}/mueaqib/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-user-id': USER_ID
      },
      body: JSON.stringify({
        serviceId: SERVICE_ID,
        description: 'Testing full flow with attachments',
        attachments: [uploadData.url]
      })
    });

    if (!requestRes.ok) {
        const errData = await requestRes.json();
        console.error('❌ Request creation failed:', JSON.stringify(errData, null, 2));
        return;
    }
    
    const requestData = await requestRes.json();
    console.log('✅ Request created successfully!');
    console.log('📊 ID:', requestData.id);
    console.log('📎 Attachments:', JSON.stringify(requestData.attachments, null, 2));

  } catch (error) {
    console.error('💥 Test failed:', error.message);
  }
}

testFullFlow();
