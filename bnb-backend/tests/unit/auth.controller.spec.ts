/**
 * Unit Tests for API Controllers
 * Comprehensive unit testing for Mira Platform API
 */

import { Request, Response } from 'express';
import { jest } from '@jest/globals';
import { 
  login, 
  register, 
  refreshToken, 
  logout,
  getProfile,
  updateProfile
} from '../../src/controllers/auth.controller';
import { 
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty
} from '../../src/controllers/property.controller';
import { 
  getBookings,
  getBooking,
  createBooking,
  updateBooking,
  cancelBooking
} from '../../src/controllers/booking.controller';
import { PrismaClient } from '@prisma/client';

// Mock Prisma Client
jest.mock('@prisma/client');
const mockPrisma = PrismaClient as jest.MockedClass<typeof PrismaClient>;

// Mock request and response
const mockRequest = (overrides: Partial<Request> = {}) => ({
  body: {},
  params: {},
  query: {},
  headers: {},
  user: null,
  ...overrides
}) as Request;

const mockResponse = () => {
  const res: Response = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    cookie: jest.fn().mockReturnThis(),
    clearCookie: jest.fn().mockReturnThis(),
  } as unknown as Response;
  return res;
};

describe('Auth Controller', () => {
  let req: Request;
  let res: Response;

  beforeEach(() => {
    req = mockRequest();
    res = mockResponse();
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'password123'
      };

      // Mock database user lookup
      (mockPrisma.prototype.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        password: 'hashedpassword',
        role: 'CLIENT',
        name: 'Test User',
        verified: true
      });

      // Mock password comparison
      const bcrypt = require('bcrypt');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true);

      // Mock JWT generation
      const jwt = require('jsonwebtoken');
      jest.spyOn(jwt, 'sign').mockReturnValue('mock-jwt-token');
      jest.spyOn(jwt, 'sign').mockReturnValue('mock-refresh-token');

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          token: 'mock-jwt-token',
          refreshToken: 'mock-refresh-token',
          user: expect.any(Object),
          expiresIn: 3600
        }
      });
    });

    it('should return 401 for invalid credentials', async () => {
      req.body = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      (mockPrisma.prototype.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        password: 'hashedpassword',
        role: 'CLIENT'
      });

      const bcrypt = require('bcrypt');
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false);

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });

    it('should return 404 for non-existent user', async () => {
      req.body = {
        email: 'nonexistent@example.com',
        password: 'password123'
      };

      (mockPrisma.prototype.user.findUnique as jest.Mock).mockResolvedValue(null);

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      req.body = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User',
        role: 'CLIENT',
        phone: '+1234567890'
      };

      // Mock user exists check
      (mockPrisma.prototype.user.findUnique as jest.Mock).mockResolvedValue(null);

      // Mock password hashing
      const bcrypt = require('bcrypt');
      jest.spyOn(bcrypt, 'hash').mockResolvedValue('hashed-password');

      // Mock user creation
      (mockPrisma.prototype.user.create as jest.Mock).mockResolvedValue({
        id: 2,
        email: 'newuser@example.com',
        name: 'New User',
        role: 'CLIENT',
        phone: '+1234567890',
        verified: false
      });

      // Mock JWT generation
      const jwt = require('jsonwebtoken');
      jest.spyOn(jwt, 'sign').mockReturnValue('mock-jwt-token');
      jest.spyOn(jwt, 'sign').mockReturnValue('mock-refresh-token');

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          token: 'mock-jwt-token',
          refreshToken: 'mock-refresh-token',
          user: expect.any(Object)
        }
      });
    });

    it('should return 409 for existing user', async () => {
      req.body = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Existing User',
        role: 'CLIENT'
      };

      (mockPrisma.prototype.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        email: 'existing@example.com'
      });

      await register(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
  });

  describe('getProfile', () => {
    it('should return user profile for authenticated user', async () => {
      req.user = { id: 1, email: 'test@example.com' };

      (mockPrisma.prototype.user.findUnique as jest.Mock).mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Test User',
        role: 'CLIENT',
        avatar: 'https://example.com/avatar.jpg',
        phone: '+1234567890',
        verified: true,
        createdAt: new Date(),
        preferences: {
          language: 'en',
          currency: 'USD',
          notifications: true
        }
      });

      await getProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object)
      });
    });

    it('should return 401 for unauthenticated request', async () => {
      req.user = null;

      await getProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
  });

  describe('updateProfile', () => {
    it('should update user profile successfully', async () => {
      req.user = { id: 1, email: 'test@example.com' };
      req.body = {
        name: 'Updated Name',
        phone: '+9876543210',
        preferences: {
          language: 'es',
          currency: 'EUR',
          notifications: false
        }
      };

      (mockPrisma.prototype.user.update as jest.Mock).mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        name: 'Updated Name',
        phone: '+9876543210',
        preferences: {
          language: 'es',
          currency: 'EUR',
          notifications: false
        }
      });

      await updateProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: expect.any(Object)
      });
    });
  });
});

describe('Property Controller', () => {
  let req: Request;
  let res: Response;

  beforeEach(() => {
    req = mockRequest();
    res = mockResponse();
    jest.clearAllMocks();
  });

  describe('getProperties', () => {
    it('should return paginated properties list', async () => {
      req.query = { page: '1', limit: '10' };

      const mockProperties = [
        {
          id: 1,
          title: 'Test Property 1',
          price: 100,
          currency: 'USD',
          location: { city: 'Test City', country: 'USA' },
          images: ['image1.jpg'],
          rating: 4.5,
          reviewsCount: 10
        },
        {
          id: 2,
          title: 'Test Property 2',
          price: 150,
          currency: 'USD',
          location: { city: 'Another City', country: 'USA' },
          images: ['image2.jpg'],
          rating: 4.8,
          reviewsCount: 25
        }
      ];

      (mockPrisma.prototype.property.findMany as jest.Mock).mockResolvedValue(mockProperties);
      (mockPrisma.prototype.property.count as jest.Mock).mockResolvedValue(50);

      await getProperties(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          properties: mockProperties,
          pagination: {
            page: 1,
            limit: 10,
            total: 50,
            totalPages: 5
          }
        }
      });
    });

    it('should filter properties by search criteria', async () => {
      req.query = { 
        search: 'beach', 
        minPrice: '100', 
        maxPrice: '500',
        location: 'Miami'
      };

      const mockProperties = [
        {
          id: 1,
          title: 'Beach House',
          price: 200,
          currency: 'USD',
          location: { city: 'Miami', country: 'USA' },
          images: ['image1.jpg'],
          rating: 4.5,
          reviewsCount: 10
        }
      ];

      (mockPrisma.prototype.property.findMany as jest.Mock).mockResolvedValue(mockProperties);
      (mockPrisma.prototype.property.count as jest.Mock).mockResolvedValue(1);

      await getProperties(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          properties: mockProperties,
          pagination: expect.any(Object)
        }
      });
    });
  });

  describe('getProperty', () => {
    it('should return property details by ID', async () => {
      req.params = { id: '1' };

      const mockProperty = {
        id: 1,
        title: 'Test Property',
        description: 'A beautiful test property',
        price: 150,
        currency: 'USD',
        location: {
          address: '123 Test Street',
          city: 'Test City',
          country: 'USA',
          coordinates: { lat: 40.7128, lng: -74.0060 }
        },
        images: ['image1.jpg', 'image2.jpg'],
        amenities: ['WiFi', 'Pool'],
        propertyType: 'House',
        bedrooms: 3,
        bathrooms: 2,
        maxGuests: 6,
        rating: 4.8,
        reviewsCount: 25,
        host: {
          id: 1,
          name: 'Host Name',
          avatar: 'avatar.jpg',
          verified: true
        }
      };

      (mockPrisma.prototype.property.findUnique as jest.Mock).mockResolvedValue(mockProperty);

      await getProperty(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockProperty
      });
    });

    it('should return 404 for non-existent property', async () => {
      req.params = { id: '999' };

      (mockPrisma.prototype.property.findUnique as jest.Mock).mockResolvedValue(null);

      await getProperty(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
  });

  describe('createProperty', () => {
    it('should create a new property successfully', async () => {
      req.user = { id: 1, role: 'HOST' };
      req.body = {
        title: 'New Property',
        description: 'A beautiful new property',
        location: {
          address: '456 New Street',
          city: 'New City',
          country: 'USA',
          coordinates: { lat: 40.7128, lng: -74.0060 }
        },
        price: 120,
        currency: 'USD',
        propertyType: 'Apartment',
        bedrooms: 2,
        bathrooms: 1,
        maxGuests: 4,
        amenities: ['WiFi', 'Kitchen'],
        rules: ['No smoking']
      };

      const mockCreatedProperty = {
        id: 3,
        title: 'New Property',
        description: 'A beautiful new property',
        location: {
          address: '456 New Street',
          city: 'New City',
          country: 'USA',
          coordinates: { lat: 40.7128, lng: -74.0060 }
        },
        price: 120,
        currency: 'USD',
        propertyType: 'Apartment',
        bedrooms: 2,
        bathrooms: 1,
        maxGuests: 4,
        amenities: ['WiFi', 'Kitchen'],
        rules: ['No smoking'],
        owner_id: 1,
        created_at: new Date()
      };

      (mockPrisma.prototype.property.create as jest.Mock).mockResolvedValue(mockCreatedProperty);

      await createProperty(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCreatedProperty
      });
    });

    it('should return 403 for non-host user', async () => {
      req.user = { id: 2, role: 'CLIENT' };
      req.body = {
        title: 'New Property',
        description: 'A beautiful new property'
      };

      await createProperty(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
  });

  describe('updateProperty', () => {
    it('should update property successfully', async () => {
      req.user = { id: 1, role: 'HOST' };
      req.params = { id: '1' };
      req.body = {
        title: 'Updated Property',
        price: 175,
        amenities: ['WiFi', 'Kitchen', 'Pool']
      };

      const mockUpdatedProperty = {
        id: 1,
        title: 'Updated Property',
        price: 175,
        amenities: ['WiFi', 'Kitchen', 'Pool'],
        owner_id: 1,
        updated_at: new Date()
      };

      (mockPrisma.prototype.property.update as jest.Mock).mockResolvedValue(mockUpdatedProperty);

      await updateProperty(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockUpdatedProperty
      });
    });

    it('should return 404 for non-existent property', async () => {
      req.user = { id: 1, role: 'HOST' };
      req.params = { id: '999' };
      req.body = { title: 'Updated Property' };

      (mockPrisma.prototype.property.findUnique as jest.Mock).mockResolvedValue(null);

      await updateProperty(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
  });

  describe('deleteProperty', () => {
    it('should delete property successfully', async () => {
      req.user = { id: 1, role: 'HOST' };
      req.params = { id: '1' };

      const mockDeletedProperty = {
        id: 1,
        title: 'Deleted Property',
        owner_id: 1
      };

      (mockPrisma.prototype.property.findUnique as jest.Mock).mockResolvedValue(mockDeletedProperty);
      (mockPrisma.prototype.property.delete as jest.Mock).mockResolvedValue(mockDeletedProperty);

      await deleteProperty(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockDeletedProperty
      });
    });

    it('should return 403 for non-owner user', async () => {
      req.user = { id: 2, role: 'CLIENT' };
      req.params = { id: '1' };

      await deleteProperty(req, res);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
  });
});

describe('Booking Controller', () => {
  let req: Request;
  let res: Response;

  beforeEach(() => {
    req = mockRequest();
    res = mockResponse();
    jest.clearAllMocks();
  });

  describe('createBooking', () => {
    it('should create a new booking successfully', async () => {
      req.user = { id: 2, role: 'CLIENT' };
      req.body = {
        propertyId: 1,
        checkIn: '2024-02-01',
        checkOut: '2024-02-03',
        guests: 2,
        specialRequests: 'Late check-in requested'
      };

      const mockProperty = {
        id: 1,
        price: 100,
        currency: 'USD',
        maxGuests: 4,
        owner_id: 1
      };

      const mockCreatedBooking = {
        id: 1,
        propertyId: 1,
        guestId: 2,
        hostId: 1,
        checkIn: '2024-02-01',
        checkOut: '2024-02-03',
        guests: 2,
        totalPrice: 200,
        currency: 'USD',
        status: 'pending',
        specialRequests: 'Late check-in requested',
        created_at: new Date()
      };

      (mockPrisma.prototype.property.findUnique as jest.Mock).mockResolvedValue(mockProperty);
      (mockPrisma.prototype.booking.create as jest.Mock).mockResolvedValue(mockCreatedBooking);

      await createBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCreatedBooking
      });
    });

    it('should return 404 for non-existent property', async () => {
      req.user = { id: 2, role: 'CLIENT' };
      req.body = {
        propertyId: 999,
        checkIn: '2024-02-01',
        checkOut: '2024-02-03',
        guests: 2
      };

      (mockPrisma.prototype.property.findUnique as jest.Mock).mockResolvedValue(null);

      await createBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });

    it('should return 400 for invalid dates', async () => {
      req.user = { id: 2, role: 'CLIENT' };
      req.body = {
        propertyId: 1,
        checkIn: '2024-02-03', // Check-in after check-out
        checkOut: '2024-02-01',
        guests: 2
      };

      const mockProperty = {
        id: 1,
        price: 100,
        currency: 'USD',
        maxGuests: 4,
        owner_id: 1
      };

      (mockPrisma.prototype.property.findUnique as jest.Mock).mockResolvedValue(mockProperty);

      await createBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
  });

  describe('getBookings', () => {
    it('should return user bookings', async () => {
      req.user = { id: 2, role: 'CLIENT' };
      req.query = { page: '1', limit: '10' };

      const mockBookings = [
        {
          id: 1,
          propertyId: 1,
          guestId: 2,
          hostId: 1,
          checkIn: '2024-02-01',
          checkOut: '2024-02-03',
          guests: 2,
          totalPrice: 200,
          status: 'confirmed'
        }
      ];

      (mockPrisma.prototype.booking.findMany as jest.Mock).mockResolvedValue(mockBookings);
      (mockPrisma.prototype.booking.count as jest.Mock).mockResolvedValue(1);

      await getBookings(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          bookings: mockBookings,
          pagination: {
            page: 1,
            limit: 10,
            total: 1,
            totalPages: 1
          }
        }
      });
    });

    it('should filter bookings by status', async () => {
      req.user = { id: 2, role: 'CLIENT' };
      req.query = { status: 'confirmed', role: 'guest' };

      const mockBookings = [
        {
          id: 1,
          propertyId: 1,
          guestId: 2,
          hostId: 1,
          checkIn: '2024-02-01',
          checkOut: '2024-02-03',
          guests: 2,
          totalPrice: 200,
          status: 'confirmed'
        }
      ];

      (mockPrisma.prototype.booking.findMany as jest.Mock).mockResolvedValue(mockBookings);
      (mockPrisma.prototype.booking.count as jest.Mock).mockResolvedValue(1);

      await getBookings(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: {
          bookings: mockBookings,
          pagination: expect.any(Object)
        }
      });
    });
  });

  describe('cancelBooking', () => {
    it('should cancel booking successfully', async () => {
      req.user = { id: 2, role: 'CLIENT' };
      req.params = { id: '1' };

      const mockBooking = {
        id: 1,
        propertyId: 1,
        guestId: 2,
        hostId: 1,
        status: 'confirmed'
      };

      const mockCancelledBooking = {
        ...mockBooking,
        status: 'cancelled'
      };

      (mockPrisma.prototype.booking.findUnique as jest.Mock).mockResolvedValue(mockBooking);
      (mockPrisma.prototype.booking.update as jest.Mock).mockResolvedValue(mockCancelledBooking);

      await cancelBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        data: mockCancelledBooking
      });
    });

    it('should return 404 for non-existent booking', async () => {
      req.user = { id: 2, role: 'CLIENT' };
      req.params = { id: '999' };

      (mockPrisma.prototype.booking.findUnique as jest.Mock).mockResolvedValue(null);

      await cancelBooking(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
  });
});

// Error handling tests
describe('Error Handling', () => {
  let req: Request;
  let res: Response;

  beforeEach(() => {
    req = mockRequest();
    res = mockResponse();
    jest.clearAllMocks();
  });

  it('should handle database errors gracefully', async () => {
      req.user = { id: 1, email: 'test@example.com' };

      (mockPrisma.prototype.user.findUnique as jest.Mock).mockRejectedValue(new Error('Database connection failed'));

      await getProfile(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });

    it('should validate required fields', async () => {
      req.body = {}; // Empty body

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });

    it('should handle malformed JSON', async () => {
      req = {
        body: 'invalid json',
        headers: {},
        params: {},
        query: {},
        user: null
      } as Request;

      await login(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        success: false,
        error: expect.any(Object)
      });
    });
});

// Performance tests
describe('Performance Tests', () => {
  let req: Request;
  let res: Response;

  beforeEach(() => {
    req = mockRequest();
    res = mockResponse();
    jest.clearAllMocks();
  });

  it('should handle large datasets efficiently', async () => {
    req.query = { limit: '1000' };

    // Mock large dataset
    const mockProperties = Array.from({ length: 1000 }, (_, i) => ({
      id: i + 1,
      title: `Property ${i + 1}`,
      price: 100 + i,
      currency: 'USD'
    }));

    (mockPrisma.prototype.property.findMany as jest.Mock).mockResolvedValue(mockProperties);
    (mockPrisma.prototype.property.count as jest.Mock).mockResolvedValue(1000);

    const startTime = Date.now();
    await getProperties(req, res);
    const endTime = Date.now();

    expect(res.status).toHaveBeenCalledWith(200);
    expect(endTime - startTime).toBeLessThan(1000); // Should complete within 1 second
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: {
        properties: mockProperties,
        pagination: expect.any(Object)
      }
    });
  });
});

// Run tests
if (require.main === module) {
  // This allows running the tests directly
  console.log('Running API controller tests...');
}
