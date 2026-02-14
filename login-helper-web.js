/**
 * LOGIN HELPER FOR WEB TESTING
 * 
 * Run this in your browser console at http://localhost:8081
 * This will simulate a logged-in user so you can test Mueaqib functionality
 */

const testUser = {
  id: "df38c1e5-c902-4c12-93b6-8c3f60b81028",
  name: "Test User",
  phone: "+966500000000",
  country: "saudi",
  createdAt: "2026-02-12T18:14:59.103Z"
};

// For React Native Web, AsyncStorage uses localStorage
localStorage.setItem('user', JSON.stringify(testUser));
localStorage.setItem('isAuthenticated', 'true');

console.log('✅ Test user logged in successfully!');
console.log('User:', testUser);
console.log('\n🔄 Please refresh the page for changes to take effect');
