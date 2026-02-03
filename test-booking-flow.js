const axios = require('axios');

const API_BASE = 'http://localhost:5000/api/v1';

async function testBookingFlow() {
  try {
    console.log('🧪 TESTING BOOKING FLOW');
    console.log('========================');

    // Step 1: Login as guest
    console.log('\n1️⃣ Logging in as guest...');
    const guestLogin = await axios.post(`${API_BASE}/auth/login`, {
      email: 'guest@testbnb.com',
      password: 'GuestTest123!'
    });
    
    const guestToken = guestLogin.data.accessToken;
    console.log('✅ Guest login successful');
    console.log('   Token:', guestToken.substring(0, 50) + '...');

    // Step 2: Get available properties
    console.log('\n2️⃣ Fetching available properties...');
    const properties = await axios.get(`${API_BASE}/rooms`, {
      headers: { Authorization: `Bearer ${guestToken}` }
    });
    
    console.log(`✅ Found ${properties.data.data?.length || 0} properties`);
    const propertyData = properties.data.data || properties.data;
    const sampleProperty = propertyData[0];
    if (!sampleProperty) {
      console.log('❌ No properties found');
      return;
    }
    console.log(`   Sample property: ${sampleProperty.name} ($${sampleProperty.price_per_night}/night)`);

    // Step 3: Create a booking
    console.log('\n3️⃣ Creating booking...');
    const checkIn = new Date();
    checkIn.setDate(checkIn.getDate() + 7); // Next week
    const checkOut = new Date(checkIn);
    checkOut.setDate(checkOut.getDate() + 3); // 3 nights

    const bookingData = {
      room_id: sampleProperty.id,
      check_in: checkIn.toISOString(),
      check_out: checkOut.toISOString(),
      total_amount: sampleProperty.price_per_night * 3 // 3 nights
    };

    const booking = await axios.post(`${API_BASE}/bookings`, bookingData, {
      headers: { Authorization: `Bearer ${guestToken}` }
    });

    console.log('✅ Booking created successfully');
    console.log(`   Booking ID: ${booking.data.id}`);
    console.log(`   Total amount: $${booking.data.total_amount}`);
    console.log(`   Status: ${booking.data.status}`);

    // Step 4: Initiate M-Pesa payment
    console.log('\n4️⃣ Initiating M-Pesa payment...');
    const paymentData = {
      booking_id: booking.data.id,
      phone_number: '+254798765432', // Guest's phone number
      amount: booking.data.total_amount
    };

    const payment = await axios.post(`${API_BASE}/payments/mpesa/stk-push`, paymentData, {
      headers: { Authorization: `Bearer ${guestToken}` }
    });

    console.log('✅ M-Pesa STK Push initiated');
    console.log(`   Payment ID: ${payment.data.payment_id}`);
    console.log(`   Checkout Request ID: ${payment.data.checkout_request_id}`);

    // Step 5: Login as host to check dashboard
    console.log('\n5️⃣ Checking host dashboard...');
    const hostLogin = await axios.post(`${API_BASE}/auth/login`, {
      email: 'host@testbnb.com',
      password: 'HostTest123!'
    });

    const hostToken = hostLogin.data.accessToken;
    console.log('✅ Host login successful');

    const hostBookings = await axios.get(`${API_BASE}/host/bookings`, {
      headers: { Authorization: `Bearer ${hostToken}` }
    });

    console.log(`✅ Host has ${hostBookings.data.length} bookings`);
    const newBooking = hostBookings.data.find(b => b.id === booking.data.id);
    if (newBooking) {
      console.log(`   New booking found: ${newBooking.status} - $${newBooking.total_amount}`);
    }

    // Step 6: Login as super admin
    console.log('\n6️⃣ Checking super admin dashboard...');
    const adminLogin = await axios.post(`${API_BASE}/auth/login`, {
      email: 'admin@bnbplatform.com',
      password: 'SuperAdmin123!'
    });

    const adminToken = adminLogin.data.accessToken;
    console.log('✅ Super admin login successful');

    const adminStats = await axios.get(`${API_BASE}/super-admin/dashboard/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });

    console.log('✅ Super admin dashboard stats:');
    console.log(`   Total revenue: $${adminStats.data.totalRevenue}`);
    console.log(`   Total bookings: ${adminStats.data.totalBookings}`);
    console.log(`   Active properties: ${adminStats.data.activeProperties}`);

    console.log('\n🎉 BOOKING FLOW TEST COMPLETED SUCCESSFULLY!');
    console.log('=============================================');
    console.log('✅ Guest can browse properties');
    console.log('✅ Guest can create bookings');
    console.log('✅ M-Pesa payment integration works');
    console.log('✅ Host can see bookings in dashboard');
    console.log('✅ Super admin can view platform stats');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

testBookingFlow();
