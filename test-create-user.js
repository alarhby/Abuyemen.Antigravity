// Quick script to create a test user in the database
const API_URL = 'http://localhost:3001';

async function createTestUser() {
  try {
    const response = await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'testuser@abuyemen.app',
        phone: '+966500000000',
        password: 'test-password',
        name: 'Test User',
        role: 'USER'
      })
    });

    if (response.ok) {
      const user = await response.json();
      console.log('✅ Test user created successfully:');
      console.log(JSON.stringify(user, null, 2));
      console.log('\n📋 Copy this user ID:', user.id);
      console.log('\n💡 You can now use this user ID to test Mueaqib requests');
    } else {
      const error = await response.text();
      console.error('❌ Failed to create user:', error);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

createTestUser();
