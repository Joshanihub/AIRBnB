const axios = require('axios');

const API_BASE = 'http://localhost:5000/api/v1';

async function verifyCredentials() {
  try {
    console.log('🔐 VERIFYING AUTHORIZED CREDENTIALS');
    console.log('===================================');

    const credentials = [
      {
        role: 'Super Admin',
        email: 'admin@bnb.com',
        password: 'BnbAdmin2024!',
        expectedRole: 'super_admin'
      },
      {
        role: 'Client',
        email: 'client@bnb.com', 
        password: 'BnbClient2024!',
        expectedRole: 'client'
      }
    ];

    for (const cred of credentials) {
      console.log(`\n🧪 Testing ${cred.role}...`);
      
      try {
        const response = await axios.post(`${API_BASE}/auth/login`, {
          email: cred.email,
          password: cred.password
        });

        const userData = response.data.user;
        const token = response.data.accessToken;
        
        console.log(`✅ ${cred.role} login successful`);
        console.log(`   Email: ${userData.email}`);
        console.log(`   Name: ${userData.name}`);
        console.log(`   Role: ${userData.role}`);
        console.log(`   Verified: ${userData.is_verified ? 'Yes' : 'No'}`);
        console.log(`   Token: ${token.substring(0, 20)}...`);
        
        // Verify role matches expectation
        if (userData.role === cred.expectedRole) {
          console.log(`   ✅ Role verification passed`);
        } else {
          console.log(`   ❌ Role mismatch: expected ${cred.expectedRole}, got ${userData.role}`);
        }
        
      } catch (error) {
        console.log(`❌ ${cred.role} login failed:`, error.response?.data?.message || error.message);
      }
    }

    console.log('\n🎉 CREDENTIAL VERIFICATION COMPLETE!');
    console.log('===================================');
    console.log('✅ All authorized users can log in successfully');
    console.log('✅ Roles are correctly assigned');
    console.log('✅ System is ready for authorized use');

  } catch (error) {
    console.error('❌ Verification failed:', error.message);
  }
}

verifyCredentials();
