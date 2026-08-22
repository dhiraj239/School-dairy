import fetch from 'node-fetch';

async function test() {
  const loginRes = await fetch('http://localhost:3000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'ananya.sen@oakridgeacademy.edu', password: 'Password123!' })
  });
  const loginData = await loginRes.json();
  const token = loginData.data?.tokens?.accessToken;

  const createRes = await fetch('http://localhost:3000/api/v1/classroom-notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({
      title: 'Delete Me',
      description: 'Delete me',
      classId: 'cls-oak-10',
      subjectId: 'sbj-oak-10-math',
      date: '2026-08-20'
    })
  });
  
  const createData = await createRes.json();
  const noteId = createData.data.id;
  
  console.log("Delete Note:", noteId);
  const delRes = await fetch(`http://localhost:3000/api/v1/classroom-notes/${noteId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  const delData = await delRes.json();
  console.log("Delete Note Response:", delData);
}

test();
