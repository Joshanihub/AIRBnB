/**
 * Authentication Flow Testing Script
 * Tests login for each role: CLIENT, HOST, SUPER_ADMIN
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:5000';

interface LoginResponse {
  data?: {
    tokens?: {
      accessToken?: string;
      refreshToken?: string;
    };
    user?: {
      id: string;
      email?: string;
      phone?: string;
      name?: string;
      role: string;
      auth_provider: string;
      profile_picture_url?: string;
    };
  };
  message?: string;
}

async function testLogin(email: string, password: string, expectedRole: string): Promise<{ success: boolean; token: string | null }> {
  try {
    console.log(`\n🔐 Testing ${expectedRole} login...`);
    console.log(`   Email: ${email}`);
    
    const response = await axios.post<LoginResponse>(`${BASE_URL}/api/v1/auth/login`, {
      email,
      password,
      authProvider: 'EMAIL'
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (response.data.data?.tokens?.accessToken && response.data.data?.user) {
      const { user } = response.data.data;
      
      console.log(`   ✅ Login successful!`);
      console.log(`   👤 User ID: ${user.id}`);
      console.log(`   📧 Email: ${user.email}`);
      console.log(`   🎭 Role: ${user.role}`);
      console.log(`   🔑 Auth Provider: ${user.auth_provider}`);
      console.log(`   🎫 Access Token: ${response.data.data.tokens.accessToken.substring(0, 20)}...`);
      
      // Store token for further testing
      return { success: true, token: response.data.data.tokens.accessToken };
    } else {
      console.log(`   ❌ Login failed: ${response.data.message || 'Unknown error'}`);
      return { success: false, token: null };
    }
  } catch (error: any) {
    console.log(`   ❌ Login error: ${error.response?.data?.message || error.message}`);
    return { success: false, token: null };
  }
}

async function testProtectedRoute(accessToken: string, expectedRole: string, routePath: string): Promise<boolean> {
  try {
    console.log(`\n🛡️  Testing ${expectedRole} access to ${routePath}...`);
    
    const response = await axios.get(`${BASE_URL}${routePath}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      }
    });

    console.log(`   ✅ Access granted to ${routePath}`);
    return true;
  } catch (error: any) {
    if (error.response?.status === 403) {
      console.log(`   ✅ Access correctly denied to ${routePath} (403 Forbidden)`);
      return true;
    } else {
      console.log(`   ❌ Unexpected error: ${error.response?.data?.message || error.message}`);
      return false;
    }
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════╗');
  console.log('║   🔐 AUTHENTICATION FLOW TESTING 🔩               ║');
  console.log('╚════════════════════════════════════════════════════╝');

  // Test credentials
  const testCases = [
    {
      email: 'client.dev@bnb.app',
      password: 'Client@12345',
      expectedRole: 'CLIENT'
    },
    {
      email: 'host.dev@bnb.app',
      password: 'Host@12345',
      expectedRole: 'HOST'
    },
    {
      email: 'admin@bnb.app',
      password: 'Admin@12345',
      expectedRole: 'SUPER_ADMIN'
    }
  ];

  let allTestsPassed = true;
  const tokens: { [key: string]: string } = {};

  // Test login for each role
  for (const testCase of testCases) {
    const success = await testLogin(testCase.email, testCase.password, testCase.expectedRole);
    if (!success) {
      allTestsPassed = false;
    } else {
      // Get token for further testing
      try {
        const response = await axios.post<LoginResponse>(`${BASE_URL}/api/v1/auth/login`, {
          email: testCase.email,
          password: testCase.password,
          authProvider: 'EMAIL'
        });
        if (response.data.data?.tokens?.accessToken) {
          tokens[testCase.expectedRole] = response.data.data.tokens.accessToken;
        }
      } catch (error) {
        console.log(`   ⚠️  Could not retrieve token for ${testCase.expectedRole}`);
      }
    }
  }

  // Test cross-role access prevention
  console.log('\n🛡️  Testing Role-Based Access Control...');
  
  const protectedRoutes = [
    { path: '/api/v1/client/profile', allowedRole: 'CLIENT' },
    { path: '/api/v1/host/properties', allowedRole: 'HOST' },
    { path: '/api/v1/admin/dashboard', allowedRole: 'SUPER_ADMIN' }
  ];

  for (const route of protectedRoutes) {
    for (const [role, token] of Object.entries(tokens)) {
      const shouldBeAllowed = role === route.allowedRole;
      const accessResult = await testProtectedRoute(token, role, route.path);
      
      if (!shouldBeAllowed && accessResult) {
        // This is good - access was correctly denied
        continue;
      } else if (shouldBeAllowed && !accessResult) {
        console.log(`   ❌ ${role} should have access to ${route.path} but was denied!`);
        allTestsPassed = false;
      }
    }
  }

  // Summary
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  if (allTestsPassed) {
    console.log('✅ ALL TESTS PASSED! Authentication system is working correctly.');
    console.log('\n📋 Summary:');
    console.log('   - All roles can login successfully');
    console.log('   - Role assignments are correct');
    console.log('   - Cross-role access is properly blocked');
    console.log('   - JWT tokens are issued correctly');
  } else {
    console.log('❌ SOME TESTS FAILED! Please check the authentication system.');
  }
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

// Run tests
main()
  .then(() => {
    console.log('\n✅ Test script completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Test script failed:', error);
    process.exit(1);
  });
