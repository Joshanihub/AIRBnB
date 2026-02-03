const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/v1';

async function testAdminEndpoints() {
  try {
    console.log('🔍 Testing Admin Content Management Endpoints...\n');

    // 1. Login as admin
    console.log('1. Logging in as admin...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@bnb.test',
      password: 'admin123456'
    });
    const token = loginResponse.data.token;
    console.log('✅ Admin login successful\n');

    const headers = { Authorization: `Bearer ${token}` };

    // 2. Test Outcome Categories
    console.log('2. Testing Outcome Categories...');
    const outcomeCategories = await axios.get(`${BASE_URL}/admin/outcome-categories`, { headers });
    console.log('✅ Get outcome categories:', outcomeCategories.data.length, 'items');

    const newCategory = await axios.post(`${BASE_URL}/admin/outcome-categories`, {
      name: 'test_category',
      label: 'Test Category',
      icon: 'test-icon',
      is_premium: false
    }, { headers });
    console.log('✅ Created outcome category:', newCategory.data.name);

    // 3. Test Services
    console.log('\n3. Testing Services...');
    const services = await axios.get(`${BASE_URL}/admin/services`, { headers });
    console.log('✅ Get services:', services.data.length, 'items');

    const newService = await axios.post(`${BASE_URL}/admin/services`, {
      name: 'Test Service',
      icon: 'test-icon',
      description: 'A test service'
    }, { headers });
    console.log('✅ Created service:', newService.data.name);

    // 4. Test Featured Content
    console.log('\n4. Testing Featured Content...');
    const featuredContent = await axios.get(`${BASE_URL}/admin/featured-content`, { headers });
    console.log('✅ Get featured content:', featuredContent.data.length, 'items');

    const newContent = await axios.post(`${BASE_URL}/admin/featured-content`, {
      title: 'Test Featured Content',
      description: 'A test featured item',
      image_url: 'https://example.com/image.jpg',
      price: 'From $100',
      rating: 4.5,
      type: 'room'
    }, { headers });
    console.log('✅ Created featured content:', newContent.data.title);

    // 5. Test Search Controller (outcome categories)
    console.log('\n5. Testing Search Controller...');
    const searchCategories = await axios.get(`${BASE_URL}/search/outcome-categories`);
    console.log('✅ Get outcome categories from search:', searchCategories.data.length, 'items');

    console.log('\n🎉 All admin endpoints working correctly!');

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testAdminEndpoints();
