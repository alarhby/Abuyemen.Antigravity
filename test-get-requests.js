
async function checkRequests() {
  const USER_ID = '1769894126204'; // The ID we saw in earlier logs
  const API_URL = 'http://localhost:3001';
  
  console.log(`🔍 Checking requests for user: ${USER_ID}`);
  try {
    const res = await fetch(`${API_URL}/mueaqib/requests`, {
      headers: { 'x-user-id': USER_ID }
    });
    
    if (!res.ok) {
        console.error(`❌ API Error: ${res.status}`);
        return;
    }
    
    const data = await res.json();
    console.log(`✅ Success! Found ${data.length} requests.`);
    if (data.length > 0) {
        console.log('Latest request:', JSON.stringify(data[0], null, 2));
    }
  } catch (error) {
    console.error('💥 Fetch failed:', error.message);
  }
}

checkRequests();
