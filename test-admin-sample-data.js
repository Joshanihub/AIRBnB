const axios = require('axios');

const API_BASE = 'http://localhost:5000/api/v1';

async function testAdminContent() {
  try {
    console.log('🔍 Testing Admin Content Management...');

    // 1. Login as admin
    console.log('\n1. Logging in as admin...');
    const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
      email: 'admin@bnb.test',
      password: 'admin123456'
    });
    const token = loginResponse.data.token;
    console.log('✅ Admin login successful');

    const headers = { Authorization: `Bearer ${token}` };

    // 2. Create sample outcome categories
    console.log('\n2. Creating sample outcome categories...');
    const categories = [
      { name: 'remote_work', label: 'Perfect for Remote Work', icon: 'laptop', is_premium: false },
      { name: 'wellness', label: 'Wellness & Recovery', icon: 'heart', is_premium: true },
      { name: 'family', label: 'Family Bonding', icon: 'users', is_premium: false },
      { name: 'adventure', label: 'Adventure Basecamp', icon: 'mountain', is_premium: true },
      { name: 'long_stay', label: 'Designed for Long Stays', icon: 'calendar', is_premium: true }
    ];

    for (const cat of categories) {
      await axios.post(`${API_BASE}/admin/outcome-categories`, cat, { headers });
    }
    console.log('✅ Created outcome categories');

    // 3. Create sample services
    console.log('\n3. Creating sample services...');
    const services = [
      { name: 'High-Speed WiFi', icon: 'wifi', description: 'Fast internet connection' },
      { name: 'Fitness Center', icon: 'dumbbell', description: 'Gym facilities' },
      { name: 'Climate Control', icon: 'wind', description: 'Air conditioning and heating' },
      { name: 'Kitchen', icon: 'utensils', description: 'Fully equipped kitchen' },
      { name: 'Outdoor Space', icon: 'flame', description: 'Patio or garden access' }
    ];

    for (const svc of services) {
      await axios.post(`${API_BASE}/admin/services`, svc, { headers });
    }
    console.log('✅ Created services');

    // 4. Create sample featured content
    console.log('\n4. Creating sample featured content...');
    const featuredContent = [
      {
        title: 'Luxury Ocean Suite',
        description: 'Stunning beachfront property with panoramic views',
        image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945',
        price: 'From $250',
        rating: 4.8,
        type: 'room'
      }
    ];

    for (const content of featuredContent) {
      await axios.post(`${API_BASE}/admin/featured-content`, content, { headers });
    }
    console.log('✅ Created featured content');

    // 5. Fetch and verify data
    console.log('\n5. Fetching data to verify...');

    const outcomeCategories = await axios.get(`${API_BASE}/search/outcome-categories`);
    console.log(`✅ Fetched ${outcomeCategories.data.length} outcome categories`);

    const servicesData = await axios.get(`${API_BASE}/admin/services`, { headers });
    console.log(`✅ Fetched ${servicesData.data.length} services`);

    const featuredData = await axios.get(`${API_BASE}/admin/featured-content`, { headers });
    console.log(`✅ Fetched ${featuredData.data.length} featured content items`);

    console.log('\n🎉 All admin content management tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testAdminContent();
