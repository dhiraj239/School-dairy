import fetch from 'node-fetch';

async function test() {
  const loginRes = await fetch('http://localhost:3000/api/v1/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'ananya.sen@oakridgeacademy.edu', password: 'Password123!' })
  });
  const loginData = await loginRes.json();
  const token = loginData.data?.tokens?.accessToken;

  // Simulate what TeacherNotesView does when 'classes' is populated
  const classId = 'cls-oak-10'; // First class
  const subjectId = 'sbj-oak-10-math'; // First subject
  
  const createRes = await fetch('http://localhost:3000/api/v1/classroom-notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({
      title: 'UI Test Note',
      description: 'UI Test description',
      classId: classId,
      subjectId: subjectId,
      date: '2026-08-20'
    })
  });
  
  const createData = await createRes.json();
  console.log("Create Note Response:", createData);
}

test();
