/**
 * Diagnostic utility script to verify backend API endpoint availability,
 * Content-Type headers, and JSON response integrity.
 */

async function verifyEndpoints() {
  const baseUrl = process.env.TEST_API_URL || 'http://localhost:3000';
  console.log(`[Diagnostic] Starting API verification against ${baseUrl}...`);

  const endpoints = [
    { name: 'Health Check', path: '/api/health', method: 'GET' },
    { name: 'Test Accounts', path: '/api/v1/auth/test-accounts', method: 'GET' },
    {
      name: 'User Register (Mock Payload)',
      path: '/api/v1/auth/register',
      method: 'POST',
      body: {
        email: `diagnostic_${Date.now()}@example.com`,
        password: 'Password123!',
        firstName: 'Diagnostic',
        lastName: 'Tester',
        schoolId: 'sch-oakridge-001',
        roleCode: 'STUDENT',
      },
    },
  ];

  for (const ep of endpoints) {
    try {
      console.log(`\nTesting [${ep.method}] ${ep.name} (${ep.path})...`);
      const url = `${baseUrl}${ep.path}`;
      const res = await fetch(url, {
        method: ep.method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: ep.body ? JSON.stringify(ep.body) : undefined,
      });

      const contentType = res.headers.get('content-type') || '';
      console.log(`  -> Status: ${res.status} ${res.statusText}`);
      console.log(`  -> Content-Type: ${contentType}`);

      if (!contentType.includes('application/json')) {
        const text = await res.text();
        console.error(`  [FAIL] Expected application/json but received non-JSON payload!`);
        console.error(`  Snippet: ${text.substring(0, 200)}...`);
      } else {
        const json = await res.json();
        console.log(`  [PASS] Successfully parsed JSON response:`, JSON.stringify(json).substring(0, 150));
      }
    } catch (err: any) {
      console.error(`  [ERROR] Request failed:`, err.message);
    }
  }

  console.log('\n[Diagnostic] Verification complete.');
}

verifyEndpoints();
