async function testMasterLogin() {
  const baseUrl = 'http://localhost:5000/api/v1/auth';
  const email = 'admin@mira.com';
  const password = 'Admin123!';

  try {
    const response = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await response.json();
    console.log('Login Status:', response.status);
    console.log('Login Response:', data);
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testMasterLogin();
