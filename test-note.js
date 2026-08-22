import fetch from 'node-fetch';

async function test() {
  const loginRes = await fetch('http://localhost:3000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'ananya.sen@oakridgeacademy.edu', password: 'Password123!' })
  });
  const loginData = await loginRes.json();
  const token = loginData.data?.tokens?.accessToken;

  const uploadRes = await fetch('http://localhost:3000/api/v1/files/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({
      originalName: 'test.pdf',
      mimeType: 'application/pdf',
      size: 1024,
      url: 'blob:http://localhost:3000/test'
    })
  });
  
  const uploadData = await uploadRes.json();
  console.log("Upload Response:", uploadData);
}

test();
