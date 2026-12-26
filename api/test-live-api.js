const fetch = require('node-fetch');

async function testApi() {
  try {
    const url = `${process.env.API_URL || 'http://localhost:3001'}/v1`;
    console.log('Testing Live API...');
    const coursesRes = await fetch(`${url}/courses`);
    console.log(`Courses status:`, coursesRes.status);
    
    const statsRes = await fetch(`${url}/lms/stats`);
    console.log(`Stats status:`, statsRes.status);
    
    const studentsRes = await fetch(`${url}/institutes/students?courseId=123`);
    console.log(`Students status:`, studentsRes.status);
  } catch(e) {
    console.error(e);
  }
}
testApi();
