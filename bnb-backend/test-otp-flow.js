// Test complete OTP flow

async function testOtpFlow() {
  const baseUrl = 'http://localhost:5000/api/v1/auth';
  const phone = '254711000001';

  try {
    // Request OTP
    console.log('=== Requesting OTP ===');
    const otpResponse = await fetch(`${baseUrl}/phone/request-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ phone })
    });

    const otpData = await otpResponse.json();
    console.log('OTP Request Status:', otpResponse.status);
    console.log('OTP Request Response:', otpData);

    // Check the database for the OTP
    console.log('\n=== Checking Database ===');
    const checkResponse = await fetch('http://localhost:5000/debug-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ phone })
    });

    if (checkResponse.ok) {
      const debugData = await checkResponse.json();
      console.log('Debug Info:', debugData);
      
      if (debugData.otp) {
        // Verify with the actual OTP
        console.log('\n=== Verifying with Actual OTP ===');
        const verifyResponse = await fetch(`${baseUrl}/phone/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            phone,
            otp: debugData.otp
          })
        });

        const verifyData = await verifyResponse.json();
        console.log('Verify Status:', verifyResponse.status);
        console.log('Verify Response:', verifyData);
      }
    } else {
      console.log('Debug endpoint not available');
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testOtpFlow();
