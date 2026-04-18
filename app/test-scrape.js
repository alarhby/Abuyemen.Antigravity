const axios = require('axios');

async function test() {
  try {
    const { data } = await axios.post('http://localhost:3001/learning/scholarships/scrape', {
      url: 'https://www.darrabeducation.com/scholarship/zhejiang-university-president-scholarship'
    });
    console.log(JSON.stringify(data, null, 2));
  } catch (error) {
    if (error.response) {
      console.error('Error Status:', error.response.status);
      console.error('Error Data:', error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

test();
