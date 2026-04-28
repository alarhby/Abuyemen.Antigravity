const fetch = require('node-fetch'); // we can use node's native fetch in Node 22

async function testApi() {
  const url = 'http://localhost:3001/v1'; 
  try {
    const statsRes = await fetch(`${url}/lms/stats`);
    console.log('Stats status:', statsRes.status);
    console.log('Stats:', await statsRes.json());
    
    const studentsRes = await fetch(`${url}/institutes/students?courseId=78b6f571-421b-4fa7-a73f-8e66c2b876af`);
    console.log('Students status:', studentsRes.status);
    console.log('Students:', await studentsRes.json());
  } catch(e) {
    console.error(e);
  }
}
testApi();
