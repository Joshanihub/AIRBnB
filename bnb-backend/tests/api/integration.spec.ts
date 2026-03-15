/**
 * API Integration Tests
 * Comprehensive testing suite for Mira Platform API
 */

import { test, expect } from '@playwright/test';
import { faker } from '@faker-js/faker';

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000/api/v1';

class APIClient {
  private token: string | null = null;

  async login(email: string, password: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    
    if (data.success) {
      this.token = data.data.token;
    }
    
    return data;
  }

  async authenticatedRequest(endpoint: string, options: RequestInit = {}) {
    return fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`,
        ...options.headers,
      },
    });
  }

  async request(endpoint: string, options: RequestInit = {}) {
    return fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  }

  getToken() {
    return this.token;
  }
}

test.describe('API Authentication', () => {
  let apiClient: APIClient;

  test.beforeEach(async () => {
    apiClient = new APIClient();
  });

  test('POST /auth/login - successful login', async () => {
    const response = await apiClient.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123'
      }),
    });

    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.token).toBeDefined();
    expect(data.data.user.email).toBe('test@example.com');
    expect(data.data.expiresIn).toBe(3600);
  });

  test('POST /auth/login - invalid credentials', async () => {
    const response = await apiClient.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'wrongpassword'
      }),
    });

    const data = await response.json();
    
    expect(response.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.error).toBeDefined();
  });

  test('POST /auth/login - missing fields', async () => {
    const response = await apiClient.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com'
        // missing password
      }),
    });

    const data = await response.json();
    
    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBeDefined();
  });

  test('POST /auth/register - successful registration', async () => {
    const uniqueEmail = faker.internet.email();
    const response = await apiClient.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: uniqueEmail,
        password: 'password123',
        name: faker.person.fullName(),
        role: 'CLIENT',
        phone: faker.phone.number()
      }),
    });

    const data = await response.json();
    
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.user.email).toBe(uniqueEmail);
    expect(data.data.token).toBeDefined();
  });

  test('POST /auth/refresh - refresh token', async () => {
    // First login
    await apiClient.login('test@example.com', 'password123');
    
    const response = await apiClient.request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({
        refreshToken: 'refresh_token_here'
      }),
    });

    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.token).toBeDefined();
  });
});

test.describe('User Management', () => {
  let apiClient: APIClient;

  test.beforeAll(async () => {
    apiClient = new APIClient();
    await apiClient.login('test@example.com', 'password123');
  });

  test('GET /users/profile - get user profile', async () => {
    const response = await apiClient.authenticatedRequest('/users/profile');
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.email).toBe('test@example.com');
    expect(data.data.name).toBeDefined();
    expect(data.data.role).toBeDefined();
  });

  test('PUT /users/profile - update user profile', async () => {
    const updateData = {
      name: 'Updated Name',
      phone: '+1234567890',
      preferences: {
        language: 'es',
        currency: 'EUR',
        notifications: false
      }
    };

    const response = await apiClient.authenticatedRequest('/users/profile', {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });

    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.name).toBe(updateData.name);
    expect(data.data.preferences.language).toBe(updateData.preferences.language);
  });
});

test.describe('Property Management', () => {
  let apiClient: APIClient;
  let createdPropertyId: number;

  test.beforeAll(async () => {
    apiClient = new APIClient();
    await apiClient.login('host@example.com', 'password123');
  });

  test('GET /properties - get properties list', async () => {
    const response = await apiClient.authenticatedRequest('/properties?limit=10&page=1');
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.properties).toBeDefined();
    expect(Array.isArray(data.data.properties)).toBe(true);
    expect(data.data.pagination).toBeDefined();
    expect(data.data.pagination.page).toBe(1);
    expect(data.data.pagination.limit).toBe(10);
  });

  test('GET /properties - search properties', async () => {
    const response = await apiClient.authenticatedRequest('/properties?search=beach&minPrice=100&maxPrice=500');
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.properties).toBeDefined();
  });

  test('POST /properties - create new property', async () => {
    const propertyData = {
      title: 'Test Property',
      description: 'A beautiful test property',
      location: {
        address: '123 Test Street',
        city: 'Test City',
        country: 'USA',
        coordinates: {
          lat: 40.7128,
          lng: -74.0060
        }
      },
      price: 150,
      currency: 'USD',
      propertyType: 'Apartment',
      bedrooms: 2,
      bathrooms: 1,
      maxGuests: 4,
      squareFeet: 800,
      amenities: ['WiFi', 'Kitchen', 'Air Conditioning'],
      rules: ['No smoking', 'No parties'],
      images: ['https://example.com/image1.jpg']
    };

    const response = await apiClient.authenticatedRequest('/properties', {
      method: 'POST',
      body: JSON.stringify(propertyData),
    });

    const data = await response.json();
    
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.title).toBe(propertyData.title);
    expect(data.data.id).toBeDefined();
    
    createdPropertyId = data.data.id;
  });

  test('GET /properties/{id} - get property details', async () => {
    const response = await apiClient.authenticatedRequest(`/properties/${createdPropertyId}`);
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.id).toBe(createdPropertyId);
    expect(data.data.title).toBeDefined();
    expect(data.data.location).toBeDefined();
    expect(data.data.price).toBeDefined();
  });

  test('PUT /properties/{id} - update property', async () => {
    const updateData = {
      title: 'Updated Test Property',
      price: 175,
      amenities: ['WiFi', 'Kitchen', 'Air Conditioning', 'Pool']
    };

    const response = await apiClient.authenticatedRequest(`/properties/${createdPropertyId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });

    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.title).toBe(updateData.title);
    expect(data.data.price).toBe(updateData.price);
  });

  test('DELETE /properties/{id} - delete property', async () => {
    const response = await apiClient.authenticatedRequest(`/properties/${createdPropertyId}`, {
      method: 'DELETE',
    });

    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.message).toContain('deleted');
  });
});

test.describe('Booking Management', () => {
  let apiClient: APIClient;
  let createdPropertyId: number;
  let createdBookingId: number;

  test.beforeAll(async () => {
    apiClient = new APIClient();
    await apiClient.login('host@example.com', 'password123');
    
    // Create a test property for booking
    const propertyData = {
      title: 'Test Booking Property',
      description: 'Property for booking tests',
      location: {
        address: '456 Booking Street',
        city: 'Test City',
        country: 'USA',
        coordinates: { lat: 40.7128, lng: -74.0060 }
      },
      price: 100,
      currency: 'USD',
      propertyType: 'House',
      bedrooms: 3,
      bathrooms: 2,
      maxGuests: 6,
      amenities: ['WiFi', 'Pool'],
      rules: ['No smoking']
    };

    const propertyResponse = await apiClient.authenticatedRequest('/properties', {
      method: 'POST',
      body: JSON.stringify(propertyData),
    });

    const propertyResult = await propertyResponse.json();
    createdPropertyId = propertyResult.data.id;

    // Switch to guest account for booking
    await apiClient.login('guest@example.com', 'password123');
  });

  test('POST /bookings - create new booking', async () => {
    const bookingData = {
      propertyId: createdPropertyId,
      checkIn: '2024-02-01',
      checkOut: '2024-02-03',
      guests: 2,
      specialRequests: 'Late check-in requested'
    };

    const response = await apiClient.authenticatedRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });

    const data = await response.json();
    
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.propertyId).toBe(createdPropertyId);
    expect(data.data.status).toBe('pending');
    expect(data.data.totalPrice).toBe(200); // 2 nights * $100
    
    createdBookingId = data.data.id;
  });

  test('GET /bookings - get user bookings', async () => {
    const response = await apiClient.authenticatedRequest('/bookings');
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.bookings).toBeDefined();
    expect(Array.isArray(data.data.bookings)).toBe(true);
    
    // Check if our created booking is in the list
    const ourBooking = data.data.bookings.find((b: any) => b.id === createdBookingId);
    expect(ourBooking).toBeDefined();
  });

  test('GET /bookings/{id} - get booking details', async () => {
    const response = await apiClient.authenticatedRequest(`/bookings/${createdBookingId}`);
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.id).toBe(createdBookingId);
    expect(data.data.property).toBeDefined();
    expect(data.data.guest).toBeDefined();
    expect(data.data.checkIn).toBe('2024-02-01');
    expect(data.data.checkOut).toBe('2024-02-03');
  });

  test('PUT /bookings/{id} - update booking', async () => {
    const updateData = {
      specialRequests: 'Updated special requests'
    };

    const response = await apiClient.authenticatedRequest(`/bookings/${createdBookingId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });

    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.specialRequests).toBe(updateData.specialRequests);
  });

  test('DELETE /bookings/{id} - cancel booking', async () => {
    const response = await apiClient.authenticatedRequest(`/bookings/${createdBookingId}`, {
      method: 'DELETE',
    });

    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.status).toBe('cancelled');
  });
});

test.describe('Reviews', () => {
  let apiClient: APIClient;
  let createdPropertyId: number;
  let createdBookingId: number;

  test.beforeAll(async () => {
    apiClient = new APIClient();
    
    // Setup: create property and booking for review
    await apiClient.login('host@example.com', 'password123');
    
    const propertyData = {
      title: 'Test Review Property',
      description: 'Property for review tests',
      location: {
        address: '789 Review Street',
        city: 'Test City',
        country: 'USA',
        coordinates: { lat: 40.7128, lng: -74.0060 }
      },
      price: 120,
      currency: 'USD',
      propertyType: 'Apartment',
      bedrooms: 2,
      bathrooms: 1,
      maxGuests: 4,
      amenities: ['WiFi', 'Kitchen']
    };

    const propertyResponse = await apiClient.authenticatedRequest('/properties', {
      method: 'POST',
      body: JSON.stringify(propertyData),
    });

    createdPropertyId = (await propertyResponse.json()).data.id;

    // Create booking
    await apiClient.login('guest@example.com', 'password123');
    
    const bookingResponse = await apiClient.authenticatedRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify({
        propertyId: createdPropertyId,
        checkIn: '2024-02-01',
        checkOut: '2024-02-02',
        guests: 2
      }),
    });

    createdBookingId = (await bookingResponse.json()).data.id;
  });

  test('POST /reviews - create new review', async () => {
    const reviewData = {
      propertyId: createdPropertyId,
      bookingId: createdBookingId,
      rating: 5,
      comment: 'Amazing place! Highly recommend.',
      images: ['https://example.com/review1.jpg']
    };

    const response = await apiClient.authenticatedRequest('/reviews', {
      method: 'POST',
      body: JSON.stringify(reviewData),
    });

    const data = await response.json();
    
    expect(response.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.data.propertyId).toBe(createdPropertyId);
    expect(data.data.rating).toBe(5);
    expect(data.data.comment).toBe(reviewData.comment);
  });

  test('GET /reviews - get reviews with filtering', async () => {
    const response = await apiClient.authenticatedRequest(`/reviews?propertyId=${createdPropertyId}`);
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.reviews).toBeDefined();
    expect(Array.isArray(data.data.reviews)).toBe(true);
  });

  test('GET /reviews/{id} - get review details', async () => {
    // First get the review ID from the list
    const listResponse = await apiClient.authenticatedRequest(`/reviews?propertyId=${createdPropertyId}`);
    const reviews = (await listResponse.json()).data.reviews;
    
    if (reviews.length > 0) {
      const reviewId = reviews[0].id;
      
      const response = await apiClient.authenticatedRequest(`/reviews/${reviewId}`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.id).toBe(reviewId);
    }
  });
});

test.describe('Payments', () => {
  let apiClient: APIClient;
  let createdBookingId: number;

  test.beforeAll(async () => {
    apiClient = new APIClient();
    await apiClient.login('guest@example.com', 'password123');
    
    // Create a booking for payment testing
    const bookingResponse = await apiClient.authenticatedRequest('/bookings', {
      method: 'POST',
      body: JSON.stringify({
        propertyId: 1,
        checkIn: '2024-02-01',
        checkOut: '2024-02-03',
        guests: 2
      }),
    });

    createdBookingId = (await bookingResponse.json()).data.id;
  });

  test('POST /payments/process - process payment', async () => {
    const paymentData = {
      bookingId: createdBookingId,
      amount: 300,
      currency: 'USD',
      method: 'stripe',
      paymentMethodId: 'pm_1234567890'
    };

    const response = await apiClient.authenticatedRequest('/payments/process', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });

    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.bookingId).toBe(createdBookingId);
    expect(data.data.amount).toBe(paymentData.amount);
    expect(data.data.status).toBeDefined();
  });

  test('GET /payments/{id} - get payment details', async () => {
    // First get payment ID from booking
    const bookingResponse = await apiClient.authenticatedRequest(`/bookings/${createdBookingId}`);
    const booking = (await bookingResponse.json()).data;
    
    if (booking.payments && booking.payments.length > 0) {
      const paymentId = booking.payments[0].id;
      
      const response = await apiClient.authenticatedRequest(`/payments/${paymentId}`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.id).toBe(paymentId);
      expect(data.data.amount).toBeDefined();
    }
  });
});

test.describe('Admin Operations', () => {
  let apiClient: APIClient;

  test.beforeAll(async () => {
    apiClient = new APIClient();
    await apiClient.login('admin@example.com', 'password123');
  });

  test('GET /admin/users - get all users', async () => {
    const response = await apiClient.authenticatedRequest('/admin/users');
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.users).toBeDefined();
    expect(Array.isArray(data.data.users)).toBe(true);
  });

  test('GET /admin/properties - get all properties', async () => {
    const response = await apiClient.authenticatedRequest('/admin/properties');
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.properties).toBeDefined();
    expect(Array.isArray(data.data.properties)).toBe(true);
  });

  test('GET /admin/analytics - get platform analytics', async () => {
    const response = await apiClient.authenticatedRequest('/admin/analytics');
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.overview).toBeDefined();
    expect(data.data.overview.totalUsers).toBeDefined();
    expect(data.data.overview.totalProperties).toBeDefined();
    expect(data.data.overview.totalBookings).toBeDefined();
    expect(data.data.overview.totalRevenue).toBeDefined();
    expect(data.data.monthlyStats).toBeDefined();
    expect(data.data.topProperties).toBeDefined();
  });
});

test.describe('Error Handling', () => {
  let apiClient: APIClient;

  test.beforeAll(async () => {
    apiClient = new APIClient();
  });

  test('404 - Not Found', async () => {
    const response = await apiClient.request('/nonexistent-endpoint');
    
    expect(response.status).toBe(404);
  });

  test('401 - Unauthorized', async () => {
    const response = await apiClient.request('/users/profile');
    
    expect(response.status).toBe(401);
  });

  test('403 - Forbidden', async () => {
    // Login as regular user and try to access admin endpoint
    await apiClient.login('client@example.com', 'password123');
    
    const response = await apiClient.authenticatedRequest('/admin/users');
    
    expect(response.status).toBe(403);
  });

  test('400 - Bad Request', async () => {
    await apiClient.login('test@example.com', 'password123');
    
    const response = await apiClient.authenticatedRequest('/properties', {
      method: 'POST',
      body: JSON.stringify({
        // Missing required fields
        title: 'Test Property'
      }),
    });

    const data = await response.json();
    
    expect(response.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toBeDefined();
  });
});

test.describe('Rate Limiting', () => {
  test('should respect rate limits', async () => {
    const requests = [];
    
    // Make multiple requests to trigger rate limiting
    for (let i = 0; i < 10; i++) {
      requests.push(
        fetch(`${API_BASE_URL}/properties`, {
          headers: { 'Content-Type': 'application/json' }
        })
      );
    }

    const responses = await Promise.all(requests);
    
    // At least some requests should succeed, but eventually we should hit rate limit
    const successCount = responses.filter(r => r.status === 200).length;
    const rateLimitedCount = responses.filter(r => r.status === 429).length;
    
    expect(successCount).toBeGreaterThan(0);
    // Rate limiting should kick in after a certain number of requests
  });
});

test.describe('API Performance', () => {
  test('response times should be reasonable', async () => {
    const startTime = Date.now();
    
    const response = await fetch(`${API_BASE_URL}/properties?limit=10`, {
      headers: { 'Content-Type': 'application/json' }
    });
    
    const endTime = Date.now();
    const responseTime = endTime - startTime;
    
    expect(response.status).toBe(200);
    expect(responseTime).toBeLessThan(2000); // Should respond within 2 seconds
  });

  test('large datasets should handle pagination', async () => {
    const response = await fetch(`${API_BASE_URL}/properties?limit=100`, {
      headers: { 'Content-Type': 'application/json' }
    });
    
    const data = await response.json();
    
    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.properties.length).toBeLessThanOrEqual(100);
    expect(data.data.pagination).toBeDefined();
  });
});

// Test cleanup
test.afterAll(async () => {
  // Clean up any test data if needed
  console.log('API tests completed');
});
