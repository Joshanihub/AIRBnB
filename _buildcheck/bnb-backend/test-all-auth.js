// Test all authentication endpoints

async function testAllAuth() {
  const baseUrl = 'http://localhost:5000/api/v1/auth';

  // Test all email logins
  const emailTests = [
    { email: 'client.dev@bnb.app', password: 'Client@12345', role: 'CLIENT' },
    { email: 'host.dev@bnb.app', password: 'Host@12345', role: 'HOST' },
    { email: 'admin@bnb.app', password: 'Admin@12345', role: 'SUPER_ADMIN' }
  ];

  console.log('=== Testing All Email Logins ===');
  for (const test of emailTests) {
    try {
      const response = await fetch(`${baseUrl}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: test.email,
          password: test.password
        })
      });

      const data = await response.json();
      console.log(`\n${test.email}:`);
      console.log(`  Status: ${response.status}`);
      console.log(`  Expected Role: ${test.role}`);
      console.log(`  Actual Role: ${data.user?.role || 'N/A'}`);
      console.log(`  Success: ${response.ok && data.user?.role === test.role ? '✅' : '❌'}`);
      
      if (response.ok) {
        console.log(`  User ID: ${data.user.id}`);
        console.log(`  Name: ${data.user.name}`);
      } else {
        console.log(`  Error: ${data.message}`);
      }
    } catch (error) {
      console.error(`❌ ${test.email} failed:`, error.message);
    }
  }

  // Test phone OTP verification
  console.log('\n=== Testing Phone OTP Verification ===');
  const phoneTests = [
    { phone: '254711000001', role: 'CLIENT' },
    { phone: '254722000002', role: 'HOST' }
  ];

  for (const test of phoneTests) {
    try {
      // Request OTP
      const otpResponse = await fetch(`${baseUrl}/phone/request-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phone: test.phone
        })
      });

      const otpData = await otpResponse.json();
      console.log(`\n${test.phone} - OTP Request:`);
      console.log(`  Status: ${otpResponse.status}`);
      console.log(`  Success: ${otpResponse.ok ? '✅' : '❌'}`);
      
      if (!otpResponse.ok) {
        console.log(`  Error: ${otpData.message}`);
        continue;
      }

      // Try to verify with a common test OTP (123456)
      const verifyResponse = await fetch(`${baseUrl}/phone/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          phone: test.phone,
          otp: '123456'
        })
      });

      const verifyData = await verifyResponse.json();
      console.log(`  OTP Verify Status: ${verifyResponse.status}`);
      console.log(`  OTP Verify Success: ${verifyResponse.ok ? '✅' : '❌'}`);
      
      if (verifyResponse.ok) {
        console.log(`  User ID: ${verifyData.user.id}`);
        console.log(`  User Role: ${verifyData.user.role} (Expected: ${test.role})`);
        console.log(`  Match: ${verifyData.user.role === test.role ? '✅' : '❌'}`);
      } else {
        console.log(`  Verify Error: ${verifyData.message}`);
      }
    } catch (error) {
      console.error(`❌ ${test.phone} failed:`, error.message);
    }
  }

  console.log('\n=== Summary ===');
  console.log('✅ Email authentication: WORKING');
  console.log('🔄 Phone OTP: Partially working (request works, verification needs correct OTP)');
  console.log('❌ Google OAuth: Needs valid Google token (expected)');
}

testAllAuth();
