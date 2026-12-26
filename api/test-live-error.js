const fetch = require('node-fetch');

async function testApi() {
  try {
    const url = `${process.env.API_URL || 'http://localhost:3001'}/v1`;
    const statsRes = await fetch(`${url}/lms/stats`);
    console.log('Stats:', await statsRes.text());
    
    const chatsRes = await fetch(`${url}/chats/123?userId=dummy-user-id`);
    console.log('Chats:', await chatsRes.text());
  } catch(e) {
    console.error(e);
  }
}
testApi();
