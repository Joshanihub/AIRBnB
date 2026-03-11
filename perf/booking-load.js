/**
 * Mira Platform - Booking Performance Test
 * 
 * k6 script to test booking flow performance under load
 * Simulates realistic booking behavior including search, selection, and payment
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');
const bookingSuccessRate = new Rate('booking_success');

// Test configuration
export const options = {
  stages: [
    { duration: '1m', target: 50 },  // Ramp up to 50 users
    { duration: '3m', target: 50 },  // Stay at 50 users
    { duration: '1m', target: 100 }, // Ramp up to 100 users
    { duration: '3m', target: 100 }, // Stay at 100 users
    { duration: '1m', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<3000'], // 95% of requests under 3s
    http_req_failed: ['rate<0.15'],    // Error rate under 15%
    errors: ['rate<0.15'],              // Custom error rate under 15%
    booking_success_rate: ['rate>0.8'], // 80% booking success rate
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000';

// Test data
const testUsers = [
  { email: 'client.dev@bnb.app', password: 'Client@12345' },
  { email: 'client.premium@bnb.app', password: 'ClientPremium@12345' },
];

const bookingData = [
  { checkIn: '2024-12-15', checkOut: '2024-12-17', guests: 2 },
  { checkIn: '2024-12-20', checkOut: '2024-12-22', guests: 3 },
  { checkIn: '2024-12-25', checkOut: '2024-12-27', guests: 2 },
];

export function setup() {
  console.log('Starting booking performance test...');
  console.log(`Target URL: ${BASE_URL}`);
}

export default function () {
  let authToken = null;
  let bookingId = null;
  
  try {
    // Step 1: Login
    const user = testUsers[Math.floor(Math.random() * testUsers.length)];
    const loginResponse = http.post(`${BASE_URL}/api/v1/auth/login`, 
      JSON.stringify({
        email: user.email,
        password: user.password
      }), {
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'k6-performance-test',
        },
      }
    );

    const loginSuccess = check(loginResponse, {
      'login status is 200': (r) => r.status === 200,
      'login returns token': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.data && body.data.token;
        } catch (e) {
          return false;
        }
      },
    });

    if (loginSuccess) {
      const loginBody = JSON.parse(loginResponse.body);
      authToken = loginBody.data.token;
    }

    errorRate.add(!loginSuccess);

    if (!authToken) {
      sleep(1);
      return;
    }

    // Step 2: Search for properties
    const searchData = bookingData[Math.floor(Math.random() * bookingData.length)];
    const searchUrl = `${BASE_URL}/api/v1/search/properties?` +
      `location=Nairobi&check_in=${searchData.checkIn}&check_out=${searchData.checkOut}&guests=${searchData.guests}&limit=10`;

    const searchResponse = http.get(searchUrl, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json',
        'User-Agent': 'k6-performance-test',
      },
    });

    const searchSuccess = check(searchResponse, {
      'search status is 200': (r) => r.status === 200,
      'search returns properties': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.data && body.data.length > 0;
        } catch (e) {
          return false;
        }
      },
    });

    errorRate.add(!searchSuccess);

    if (!searchSuccess) {
      sleep(1);
      return;
    }

    // Step 3: Get property details
    const searchBody = JSON.parse(searchResponse.body);
    const firstProperty = searchBody.data[0];
    
    const propertyResponse = http.get(`${BASE_URL}/api/v1/properties/${firstProperty.id}`, {
      headers: {
        'Authorization': `Bearer ${authToken}`,
        'Content-Type': 'application/json',
        'User-Agent': 'k6-performance-test',
      },
    });

    const propertySuccess = check(propertyResponse, {
      'property details status is 200': (r) => r.status === 200,
      'property has availability': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.data && body.data.availability;
        } catch (e) {
          return false;
        }
      },
    });

    errorRate.add(!propertySuccess);

    if (!propertySuccess) {
      sleep(1);
      return;
    }

    // Step 4: Create booking
    const bookingPayload = {
      property_id: firstProperty.id,
      check_in: searchData.checkIn,
      check_out: searchData.checkOut,
      guests: searchData.guests,
      total_amount: firstProperty.price_per_night * 2, // Simplified calculation
      currency: 'KES',
    };

    const bookingResponse = http.post(`${BASE_URL}/api/v1/bookings`, 
      JSON.stringify(bookingPayload), {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
          'User-Agent': 'k6-performance-test',
        },
      }
    );

    const bookingSuccess = check(bookingResponse, {
      'booking status is 201': (r) => r.status === 201,
      'booking returns ID': (r) => {
        try {
          const body = JSON.parse(r.body);
          return body.data && body.data.id;
        } catch (e) {
          return false;
        }
      },
    });

    if (bookingSuccess) {
      const bookingBody = JSON.parse(bookingResponse.body);
      bookingId = bookingBody.data.id;
    }

    bookingSuccessRate.add(bookingSuccess);
    errorRate.add(!bookingSuccess);

    // Step 5: Process payment (mock for performance test)
    if (bookingId) {
      const paymentPayload = {
        booking_id: bookingId,
        provider: 'mpesa',
        phone: '+254711000001',
        amount: bookingPayload.total_amount,
        currency: 'KES',
      };

      const paymentResponse = http.post(`${BASE_URL}/api/v1/payments/initiate`, 
        JSON.stringify(paymentPayload), {
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
            'User-Agent': 'k6-performance-test',
          },
        }
      );

      const paymentSuccess = check(paymentResponse, {
        'payment status is 200': (r) => r.status === 200,
        'payment initiated': (r) => {
          try {
            const body = JSON.parse(r.body);
            return body.data && body.data.status === 'pending';
          } catch (e) {
            return false;
          }
        },
      });

      errorRate.add(!paymentSuccess);
    }

  } catch (error) {
    console.error('Error in booking flow:', error);
    errorRate.add(1);
  }

  // Think time between booking attempts
  sleep(Math.random() * 5 + 2); // 2-7 seconds
}

export function teardown() {
  console.log('Booking performance test completed.');
}
