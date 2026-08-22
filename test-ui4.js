import fetch from 'node-fetch';

async function test() {
  const loginRes = await fetch('http://localhost:3000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'aarav.kumar@student.oakridge.edu', password: 'Password123!' })
  });
  const loginData = await loginRes.json();
  const token = loginData.data?.tokens?.accessToken;

  console.log("Logged in:", loginData.data.user.email);
  
  const getRes = await fetch('http://localhost:3000/api/v1/classroom-notes', {
    method: 'GET',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const getData = await getRes.json();
  console.log("Get Notes Response:", getData);
}

test();
