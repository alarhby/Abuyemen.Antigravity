const fetch = require('node-fetch');

async function testApi() {
  const ports = [3000, 3001, 3002, 3003, 3004, 8080];
  for (const port of ports) {
    try {
      const url = `http://localhost:${port}/v1/courses`;
      const res = await fetch(url);
      if (res.ok) {
        console.log(`✅ Success on port ${port} -> /v1/courses`);
        const statsRes = await fetch(`http://localhost:${port}/v1/lms/stats`);
        console.log(`Stats status on port ${port}:`, statsRes.status);
        
        const studentsRes = await fetch(`http://localhost:${port}/v1/institutes/students?courseId=some-id`);
        console.log(`Students status on port ${port}:`, studentsRes.status);
      }
    } catch(e) {
      // ignore ECONNREFUSED
    }
  }
}
testApi();
