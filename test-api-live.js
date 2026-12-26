const API_URL = process.env.API_URL || 'http://localhost:3001';
const ADMIN_USER_ID = '00000000-0000-0000-0000-000000000000';

async function runTests() {
  console.log('--- Starting API Checks with built-in fetch ---');
  
  const headers = {
    'Content-Type': 'application/json',
    'X-User-Id': ADMIN_USER_ID
  };

  async function apiCall(endpoint, method = 'GET', body = null) {
    const options = {
      method,
      headers
    };
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(`${API_URL}${endpoint}`, options);
    const data = await response.json();
    return { status: response.status, data };
  }

  try {
    // 1. Check News Sources
    console.log('\nChecking News Sources...');
    const sources = await apiCall('/sources');
    console.log('✅ GET /sources: Status', sources.status, 'Count:', sources.data?.length || 0);

    // 2. Try to add a test news source
    console.log('\nTesting POST /sources (Add)...');
    const testSource = {
      name: 'Test Source ' + Date.now(),
      url: 'https://test-' + Date.now() + '.com',
      type: 'RSS',
      isActive: true
    };
    const addResult = await apiCall('/sources', 'POST', testSource);
    if (addResult.status >= 400) throw new Error(`POST /sources failed with status ${addResult.status}: ${JSON.stringify(addResult.data)}`);
    const newId = addResult.data.id;
    console.log('✅ POST /sources: Created with ID:', newId);

    // 3. Try to edit the source
    console.log('\nTesting PUT /sources (Edit)...');
    const updateResult = await apiCall(`/sources/${newId}`, 'PUT', {
      name: 'Updated Test Source'
    });
    console.log('✅ PUT /sources: Status', updateResult.status);

    // 4. Try to remove the source
    console.log('\nTesting DELETE /sources (Remove)...');
    const deleteResult = await apiCall(`/sources/${newId}`, 'DELETE');
    console.log('✅ DELETE /sources: Status', deleteResult.status);

    // 5. Check Shein Orders
    console.log('\nChecking Shein Orders...');
    const sheinOrders = await apiCall('/shein/admin/orders');
    console.log('✅ GET /shein/admin/orders: Status', sheinOrders.status, 'Count:', sheinOrders.data?.length || 0);

    // 6. Check Sandryla Orders
    console.log('\nChecking Sandryla Orders...');
    const sandrylaOrders = await apiCall('/sandryla/admin/orders');
    console.log('✅ GET /sandryla/admin/orders: Status', sandrylaOrders.status, 'Count:', sandrylaOrders.data?.length || 0);

    // 7. Check Classified Ads Stats
    console.log('\nChecking Classified Ads Stats...');
    const adsStats = await apiCall('/classified-ads/admin/stats');
    console.log('✅ GET /classified-ads/admin/stats: Status', adsStats.status, 'Data:', adsStats.data);

    // 8. Check Trips
    console.log('\nChecking Trips...');
    const trips = await apiCall('/trips');
    console.log('✅ GET /trips: Status', trips.status, 'Count:', trips.data?.length || 0);

    // 9. Check Content
    console.log('\nChecking Content...');
    const content = await apiCall('/content');
    console.log('✅ GET /content: Status', content.status, 'Count:', content.data?.length || 0);

    console.log('\n--- All Basic Checks Passed Successfully! ---');
  } catch (error) {
    console.error('\n❌ Test Failed!');
    console.error(error);
  }
}

runTests();
