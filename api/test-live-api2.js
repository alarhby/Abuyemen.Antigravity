const fetch = require('node-fetch');

async function testApi() {
  try {
    const url = `${process.env.API_URL || 'http://localhost:3001'}/v1`;
    const chatsRes = await fetch(`${url}/chats/123?userId=dummy-user-id`);
    console.log(`Chats status:`, chatsRes.status);
    
    // Also test courses/:id
    const courseRes = await fetch(`${url}/courses/123`);
    console.log(`Course by ID status:`, courseRes.status);
  } catch(e) {
    console.error(e);
  }
}
testApi();
