const axios = require('axios');

const API_BASE = 'http://localhost:5000/api/v1';

async function simpleTest() {
  try {
    console.log('🧪 SIMPLE BOOKING TEST');
    console.log('======================');

    // Step 1: Login as guest
    console.log('\n1️⃣ Logging in as guest...');
    const guestLogin = await axios.post(`${API_BASE}/auth/login`, {
      email: 'guest@testbnb.com',
      password: 'GuestTest123!'
    });
    
    const guestToken = guestLogin.data.accessToken;
    console.log('✅ Guest login successful');

    // Step 2: Get available properties
    console.log('\n2️⃣ Fetching available properties...');
    const properties = await axios.get(`${API_BASE}/rooms`, {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    
    const propertyData = properties.data.data || properties.data;
    const sampleProperty = propertyData[0];
    console.log(`✅ Found property: ${sampleProperty.name}`);

    // Step 3: Create a simple booking
    console.log('\n3️⃣ Creating booking...');
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 7);
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + 2);

    const bookingData = {
      room_id: sampleProperty.id,
      check_in: checkIn.toISOString(),
      check_out: checkOut.toISOString(),
      guests: 2,
      currency: 'USD',
      includeInsurance: false
    };

    console.log('Booking data:', JSON.stringify(bookingData, null, 2));

    const booking = await axios.post(`${API_BASE}/bookings`, bookingData, {
      headers: { Authorization: `Bearer ${guestToken}` }
    });

    console.log('✅ Booking created successfully');
    console.log(`   Booking ID: ${booking.data.id}`);
    console.log(`   Total amount: $${booking.data.total_amount}`);

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    }
  }
}

simpleTest();
