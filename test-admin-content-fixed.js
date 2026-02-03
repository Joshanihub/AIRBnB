const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/v1';

async function testAdminContentEndpoints() {
  try {
    console.log('Testing Admin Content Management Endpoints...\n');

    // First, login as admin
    console.log('1. Logging in as admin...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@bnb.com',
      password: 'BnbAdmin2024!'
    });

    const { accessToken } = loginResponse.data;
    console.log('✓ Login successful\n');

    const headers = {
      'Authorization': `Bearer ${accessToken}`
    };

    // Test Outcome Categories
    console.log('2. Testing Outcome Categories...');

    // Create outcome category
    console.log('   Creating outcome category...');
    const createOutcomeResponse = await axios.post(`${BASE_URL}/admin/outcome-categories`, {
      name: 'remote_work',
      label: 'Perfect for Remote Work',
      icon: 'laptop',
      is_premium: false
    }, { headers });
    console.log('   ✓ Created:', createOutcomeResponse.data);

    // Get all outcome categories
    console.log('   Getting all outcome categories...');
    const getOutcomesResponse = await axios.get(`${BASE_URL}/admin/outcome-categories`, { headers });
    console.log('   ✓ Found:', getOutcomesResponse.data.length, 'categories');

    // Update outcome category
    const categoryId = createOutcomeResponse.data.id;
    console.log('   Updating outcome category...');
    await axios.put(`${BASE_URL}/admin/outcome-categories/${categoryId}`, {
      label: 'Perfect for Remote Work (Updated)',
      is_premium: true
    }, { headers });
    console.log('   ✓ Updated category');

    // Test Services
    console.log('\n3. Testing Services...');

    // Create service
    console.log('   Creating service...');
    const createServiceResponse = await axios.post(`${BASE_URL}/admin/services`, {
      name: 'High-Speed WiFi',
      icon: 'wifi',
      description: 'Fast internet connection'
    }, { headers });
    console.log('   ✓ Created:', createServiceResponse.data);

    // Get all services
    console.log('   Getting all services...');
    const getServicesResponse = await axios.get(`${BASE_URL}/admin/services`, { headers });
    console.log('   ✓ Found:', getServicesResponse.data.length, 'services');

    // Test Featured Content
    console.log('\n4. Testing Featured Content...');

    // Create featured content
    console.log('   Creating featured content...');
    const createFeaturedResponse = await axios.post(`${BASE_URL}/admin/featured-content`, {
      title: 'Luxury Ocean Suite',
      description: 'Beautiful beachfront property',
      image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945',
      price: 'From $250',
      rating: 4.9,
      type: 'room'
    }, { headers });
    console.log('   ✓ Created:', createFeaturedResponse.data);

    // Get all featured content
    console.log('   Getting all featured content...');
    const getFeaturedResponse = await axios.get(`${BASE_URL}/admin/featured-content`, { headers });
    console.log('   ✓ Found:', getFeaturedResponse.data.length, 'featured items');

    // Test public endpoints (no auth required)
    console.log('\n5. Testing Public Endpoints...');

    // Test outcome categories (public)
    console.log('   Testing public outcome categories...');
    const publicOutcomesResponse = await axios.get(`${BASE_URL}/search/outcome-categories`);
    console.log('   ✓ Public outcome categories:', publicOutcomesResponse.data.length, 'items');

    // Test services (public)
    console.log('   Testing public services...');
    const publicServicesResponse = await axios.get(`${BASE_URL}/admin/services`);
    console.log('   ✓ Public services:', publicServicesResponse.data.length, 'items');

    // Test featured content (public)
    console.log('   Testing public featured content...');
    const publicFeaturedResponse = await axios.get(`${BASE_URL}/admin/featured-content`);
    console.log('   ✓ Public featured content:', publicFeaturedResponse.data.length, 'items');

    console.log('\n✅ All admin content endpoints tested successfully!');

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      console.log('Note: Make sure admin user exists. Run create-admin-user.js first.');
    }
  }
}

testAdminContentEndpoints();
