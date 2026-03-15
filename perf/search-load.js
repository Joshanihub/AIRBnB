/**
 * Mira Platform - Search Performance Test
 * 
 * k6 script to test search endpoint performance under load
 * Simulates realistic user search behavior with various queries
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

// Custom metrics
const errorRate = new Rate('errors');

// Test configuration
export const options = {
  stages: [
    { duration: '2m', target: 100 }, // Ramp up to 100 users
    { duration: '5m', target: 100 }, // Stay at 100 users
    { duration: '2m', target: 200 }, // Ramp up to 200 users
    { duration: '5m', target: 200 }, // Stay at 200 users
    { duration: '2m', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'], // 95% of requests under 2s
    http_req_failed: ['rate<0.1'],     // Error rate under 10%
    errors: ['rate<0.1'],              // Custom error rate under 10%
  },
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000';

// Test data
const searchQueries = [
  { location: 'Nairobi', checkIn: '2024-12-15', checkOut: '2024-12-17', guests: 2 },
  { location: 'Mombasa', checkIn: '2024-12-20', checkOut: '2024-12-23', guests: 4 },
  { location: 'Kisumu', checkIn: '2024-12-25', checkOut: '2024-12-27', guests: 2 },
  { location: 'Nakuru', checkIn: '2025-01-01', checkOut: '2025-01-03', guests: 3 },
  { location: 'Eldoret', checkIn: '2025-01-05', checkOut: '2025-01-07', guests: 2 },
];

export function setup() {
  // Setup: create any necessary test data
  console.log('Starting search performance test...');
  console.log(`Target URL: ${BASE_URL}`);
}

const searchLoadTest = async () => {
  // Random search query
  const query = searchQueries[Math.floor(Math.random() * searchQueries.length)];
  
  // Build search URL
  const searchUrl = `${BASE_URL}/api/v1/search/properties?` +
    `location=${encodeURIComponent(query.location)}` +
    `&check_in=${query.checkIn}` +
    `&check_out=${query.checkOut}` +
    `&guests=${query.guests}` +
    `&page=1&limit=20`;
  
  // Headers
  const params = {
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'k6-performance-test',
    },
  };

  // Make search request
  const response = http.get(searchUrl, params);
  
  // Check response
  const success = check(response, {
    'search status is 200': (r) => r.status === 200,
    'search response time < 2s': (r) => r.timings.duration < 2000,
    'search returns results': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.data && body.data.length >= 0;
      } catch (e) {
        return false;
      }
    },
    'search has proper structure': (r) => {
      try {
        const body = JSON.parse(r.body);
        return body.data && body.pagination && body.meta;
      } catch (e) {
        return false;
      }
    },
  });

  // Record error rate
  errorRate.add(!success);

  // Random think time between requests (simulating user behavior)
  sleep(Math.random() * 3 + 1); // 1-4 seconds
};

module.exports = searchLoadTest;

export function teardown() {
  console.log('Search performance test completed.');
}
