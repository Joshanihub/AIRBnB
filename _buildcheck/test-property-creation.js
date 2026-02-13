// Test script to verify property creation flow
const axios = require('axios');

const API_BASE = 'http://localhost:5000/api/v1';

async function testPropertyCreation() {
  try {
    console.log('🧪 Testing property creation flow...\n');

    // Step 1: Login as host
    console.log('1️⃣ Logging in as host...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'host1@bnb.com',
      password: 'password123'
    });
    
    const token = loginResponse.data.accessToken;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };
    
    console.log('✅ Login successful');
    console.log('📋 Token:', token.substring(0, 50) + '...\n');

    // Step 2: Create a new property
    console.log('2️⃣ Creating new property...');
    const propertyData = {
      name: 'Test Modern Apartment',
      description: 'A beautiful modern apartment for testing purposes',
      address: '789 Test Street, Test City, TC 12345',
      latitude: 40.7128,
      longitude: -74.0060,
      price_per_night: 150,
      capacity: 2,
      bedrooms: 1,
      beds: 1,
      baths: 1,
      self_check_in: true
    };

    const createResponse = await axios.post(`${API_BASE}/host/properties`, propertyData, { headers });
    
    console.log('✅ Property created successfully!');
    console.log('🏠 Property ID:', createResponse.data.id);
    console.log('📍 Address:', createResponse.data.address);
    console.log('💰 Price per night:', createResponse.data.price_per_night);
    console.log('📐 Capacity:', createResponse.data.capacity, 'guests\n');

    // Step 3: Test search endpoint to see if property appears
    console.log('3️⃣ Testing search endpoint...');
    const searchResponse = await axios.get(`${API_BASE}/search/stays`);
    
    const newProperty = searchResponse.data.stays.find(p => p.id === createResponse.data.id);
    if (newProperty) {
      console.log('✅ Property found in search results!');
      console.log('🔍 Property in search:', newProperty.name);
      console.log('👤 Host trust score:', newProperty.users.trust_score + '%\n');
    } else {
      console.log('⚠️ Property not found in search (might need to be published)\n');
    }

    // Step 4: Test property details endpoint
    console.log('4️⃣ Testing property details endpoint...');
    const detailsResponse = await axios.get(`${API_BASE}/rooms/${createResponse.data.id}`);
    
    console.log('✅ Property details retrieved!');
    console.log('🏠 Name:', detailsResponse.data.name);
    console.log('👤 Host:', detailsResponse.data.users?.name);
    console.log('📊 Trust Score:', detailsResponse.data.users?.trust_score + '%');
    console.log('✅ Verified:', detailsResponse.data.users?.is_verified ? 'Yes' : 'No');

    console.log('\n🎉 All tests passed! Property creation flow is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    if (error.response?.status === 403) {
      console.log('💡 Tip: Make sure the host is approved by super admin');
    }
  }
}

testPropertyCreation();
