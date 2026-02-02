
import fetch from 'node-fetch';

async function checkEncoding() {
  const url = 'http://anbaaden.net/rss/main/';
  const res = await fetch(url);
  console.log('Status:', res.status);
  console.log('Content-Type:', res.headers.get('content-type'));
  
  const buffer = await res.arrayBuffer();
  // Try to decode as windows-1256
  const decoder1256 = new TextDecoder('windows-1256');
  const text1256 = decoder1256.decode(buffer);
  console.log('Sample 1256 (first 100 chars):', text1256.substring(0, 100));
  
  const decoderUtf8 = new TextDecoder('utf-8');
  const textUtf8 = decoderUtf8.decode(buffer);
  console.log('Sample UTF-8 (first 100 chars):', textUtf8.substring(0, 100));
}

checkEncoding();
