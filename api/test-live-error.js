const fetch = require('node-fetch');

async function testApi() {
  try {
    const url = `https://abuyemen-api.vercel.app/v1`;
    const statsRes = await fetch(`${url}/lms/stats`);
    console.log('Stats:', await statsRes.text());
    
    const chatsRes = await fetch(`${url}/chats/123?userId=dummy-user-id`);
    console.log('Chats:', await chatsRes.text());
  } catch(e) {
    console.error(e);
  }
}
testApi();
