# Mira Platform API Documentation

## Overview

The Mira Platform API provides a comprehensive RESTful interface for managing vacation rental properties, bookings, users, and platform operations. This document covers all available endpoints, authentication, request/response formats, and usage examples.

## Base Information

- **Base URL**: `https://api.mira.com/api/v1`
- **Authentication**: JWT Bearer Token
- **Content-Type**: `application/json`
- **Rate Limiting**: 200 requests per 15 minutes
- **API Version**: v1

## Authentication

### JWT Authentication

All API endpoints (except public ones) require JWT authentication:

```http
Authorization: Bearer <your-jwt-token>
```

### Getting Access Token

```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "role": "HOST",
      "name": "John Doe"
    },
    "expiresIn": 3600
  }
}
```

## Response Format

### Success Response

```json
{
  "success": true,
  "data": {
    // Response data here
  },
  "message": "Operation completed successfully"
}
```

### Error Response

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input data",
    "details": {
      "field": "email",
      "reason": "Invalid email format"
    }
  }
}
```

## API Endpoints

### Authentication

#### POST /auth/login
Login user with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "jwt_token_here",
    "refreshToken": "refresh_token_here",
    "user": {
      "id": 1,
      "email": "user@example.com",
      "name": "John Doe",
      "role": "HOST",
      "avatar": "https://example.com/avatar.jpg"
    },
    "expiresIn": 3600
  }
}
```

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "name": "Jane Doe",
  "role": "CLIENT",
  "phone": "+1234567890"
}
```

#### POST /auth/refresh
Refresh access token using refresh token.

**Request Body:**
```json
{
  "refreshToken": "refresh_token_here"
}
```

#### POST /auth/logout
Logout user and invalidate tokens.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

### Users

#### GET /users/profile
Get current user profile.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "user@example.com",
    "name": "John Doe",
    "role": "HOST",
    "avatar": "https://example.com/avatar.jpg",
    "phone": "+1234567890",
    "verified": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "preferences": {
      "language": "en",
      "currency": "USD",
      "notifications": true
    }
  }
}
```

#### PUT /users/profile
Update user profile.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "name": "John Smith",
  "phone": "+1234567890",
  "preferences": {
    "language": "es",
    "currency": "EUR",
    "notifications": false
  }
}
```

#### GET /users/{userId}
Get user by ID (Admin only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

### Properties

#### GET /properties
Get all properties with filtering and pagination.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 20)
- `search` (string): Search term
- `location` (string): Location filter
- `minPrice` (number): Minimum price
- `maxPrice` (number): Maximum price
- `propertyType` (string): Property type filter
- `amenities` (string[]): Amenity filters

**Response:**
```json
{
  "success": true,
  "data": {
    "properties": [
      {
        "id": 1,
        "title": "Beautiful Beach House",
        "description": "Stunning beachfront property...",
        "location": {
          "address": "123 Beach Road",
          "city": "Miami",
          "country": "USA",
          "coordinates": {
            "lat": 25.7617,
            "lng": -80.1918
          }
        },
        "price": 150,
        "currency": "USD",
        "images": [
          "https://example.com/image1.jpg",
          "https://example.com/image2.jpg"
        ],
        "amenities": ["WiFi", "Pool", "Air Conditioning"],
        "propertyType": "House",
        "bedrooms": 3,
        "bathrooms": 2,
        "maxGuests": 6,
        "rating": 4.8,
        "reviewsCount": 127,
        "host": {
          "id": 1,
          "name": "John Doe",
          "avatar": "https://example.com/avatar.jpg",
          "verified": true
        },
        "availability": {
          "available": true,
          "blockedDates": ["2024-01-15", "2024-01-16"]
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

#### GET /properties/{id}
Get property details by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Beautiful Beach House",
    "description": "Detailed description...",
    "location": {
      "address": "123 Beach Road",
      "city": "Miami",
      "country": "USA",
      "coordinates": {
        "lat": 25.7617,
        "lng": -80.1918
      }
    },
    "price": 150,
    "currency": "USD",
    "images": [
      {
        "url": "https://example.com/image1.jpg",
        "isPrimary": true
      }
    ],
    "amenities": ["WiFi", "Pool", "Air Conditioning"],
    "propertyType": "House",
    "bedrooms": 3,
    "bathrooms": 2,
    "maxGuests": 6,
    "squareFeet": 2000,
    "yearBuilt": 2020,
    "rating": 4.8,
    "reviewsCount": 127,
    "host": {
      "id": 1,
      "name": "John Doe",
      "avatar": "https://example.com/avatar.jpg",
      "verified": true,
      "responseRate": 0.95,
      "responseTime": "1 hour"
    },
    "availability": {
      "available": true,
      "blockedDates": ["2024-01-15", "2024-01-16"],
      "minStay": 2,
      "checkInTime": "15:00",
      "checkOutTime": "11:00"
    },
    "rules": [
      "No smoking",
      "No pets",
      "Quiet hours after 10 PM"
    ],
    "cancellationPolicy": {
      "type": "strict",
      "description": "50% refund up to 7 days before check-in"
    }
  }
}
```

#### POST /properties
Create a new property (Host only).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "title": "Cozy Downtown Apartment",
  "description": "Modern apartment in downtown...",
  "location": {
    "address": "456 Main St",
    "city": "New York",
    "country": "USA",
    "coordinates": {
      "lat": 40.7128,
      "lng": -74.0060
    }
  },
  "price": 120,
  "currency": "USD",
  "propertyType": "Apartment",
  "bedrooms": 2,
  "bathrooms": 1,
  "maxGuests": 4,
  "squareFeet": 800,
  "amenities": ["WiFi", "Kitchen", "Air Conditioning"],
  "rules": ["No smoking", "No parties"],
  "images": [
    "https://example.com/image1.jpg",
    "https://example.com/image2.jpg"
  ]
}
```

#### PUT /properties/{id}
Update property details (Owner only).

#### DELETE /properties/{id}
Delete property (Owner only).

### Bookings

#### GET /bookings
Get user's bookings.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Query Parameters:**
- `status` (string): Filter by status (pending, confirmed, cancelled)
- `role` (string): Filter by role (guest, host)
- `page` (number): Page number
- `limit` (number): Items per page

**Response:**
```json
{
  "success": true,
  "data": {
    "bookings": [
      {
        "id": 1,
        "property": {
          "id": 1,
          "title": "Beautiful Beach House",
          "images": ["https://example.com/image1.jpg"]
        },
        "guest": {
          "id": 2,
          "name": "Jane Smith",
          "avatar": "https://example.com/avatar2.jpg"
        },
        "host": {
          "id": 1,
          "name": "John Doe"
        },
        "checkIn": "2024-02-01",
        "checkOut": "2024-02-03",
        "guests": 2,
        "totalPrice": 300,
        "currency": "USD",
        "status": "confirmed",
        "createdAt": "2024-01-15T10:30:00Z",
        "specialRequests": "Late check-in requested"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 5,
      "totalPages": 1
    }
  }
}
```

#### POST /bookings
Create a new booking.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request Body:**
```json
{
  "propertyId": 1,
  "checkIn": "2024-02-01",
  "checkOut": "2024-02-03",
  "guests": 2,
  "specialRequests": "Late check-in requested"
}
```

#### GET /bookings/{id}
Get booking details by ID.

#### PUT /bookings/{id}
Update booking (Guest/Host only).

#### DELETE /bookings/{id}
Cancel booking (Guest only).

### Reviews

#### GET /reviews
Get reviews with filtering.

**Query Parameters:**
- `propertyId` (number): Filter by property
- `userId` (number): Filter by user
- `rating` (number): Filter by rating
- `page` (number): Page number
- `limit` (number): Items per page

#### POST /reviews
Create a new review (Guest only).

**Request Body:**
```json
{
  "propertyId": 1,
  "bookingId": 1,
  "rating": 5,
  "comment": "Amazing place! Highly recommend.",
  "images": ["https://example.com/review1.jpg"]
}
```

#### GET /reviews/{id}
Get review details by ID.

#### PUT /reviews/{id}
Update review (Author only).

#### DELETE /reviews/{id}
Delete review (Author/Admin only).

### Payments

#### POST /payments/process
Process a payment.

**Request Body:**
```json
{
  "bookingId": 1,
  "amount": 300,
  "currency": "USD",
  "method": "stripe",
  "paymentMethodId": "pm_1234567890"
}
```

#### GET /payments/{id}
Get payment details by ID.

#### POST /payments/refund
Process a refund.

**Request Body:**
```json
{
  "paymentId": 1,
  "amount": 150,
  "reason": "Guest cancellation"
}
```

### Messages

#### GET /messages/conversations
Get user's conversations.

**Headers:**
```
Authorization: Bearer <jwt-token>
```

#### GET /messages/conversations/{id}
Get conversation messages.

#### POST /messages/send
Send a message.

**Request Body:**
```json
{
  "conversationId": 1,
  "message": "Hi, is the property available next weekend?",
  "type": "text"
}
```

### Admin

#### GET /admin/users
Get all users (Admin only).

#### GET /admin/properties
Get all properties (Admin only).

#### GET /admin/bookings
Get all bookings (Admin only).

#### GET /admin/analytics
Get platform analytics (Admin only).

**Response:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalUsers": 10000,
      "totalProperties": 2500,
      "totalBookings": 15000,
      "totalRevenue": 2500000
    },
    "monthlyStats": [
      {
        "month": "2024-01",
        "newUsers": 500,
        "newProperties": 50,
        "bookings": 1200,
        "revenue": 200000
      }
    ],
    "topProperties": [
      {
        "id": 1,
        "title": "Luxury Villa",
        "bookings": 150,
        "revenue": 45000
      }
    ]
  }
}
```

### Enhanced Features

#### GET /enhanced-ai/property-description
Generate AI-powered property description.

**Request Body:**
```json
{
  "propertyData": {
    "title": "Beach House",
    "location": "Miami Beach",
    "amenities": ["Pool", "WiFi", "Air Conditioning"],
    "bedrooms": 3,
    "propertyType": "House"
  }
}
```

#### GET /enhanced-subscription/analytics
Get subscription analytics (Admin only).

#### GET /enhanced-accessibility/settings
Get accessibility settings.

#### POST /enhanced-localization/translate
Translate text to target language.

**Request Body:**
```json
{
  "text": "Welcome to Mira",
  "targetLanguage": "es",
  "sourceLanguage": "en"
}
```

## Error Codes

| Code | Description |
|------|-------------|
| VALIDATION_ERROR | Invalid input data |
| UNAUTHORIZED | Authentication required |
| FORBIDDEN | Insufficient permissions |
| NOT_FOUND | Resource not found |
| CONFLICT | Resource conflict |
| RATE_LIMIT_EXCEEDED | Too many requests |
| INTERNAL_ERROR | Server error |
| SERVICE_UNAVAILABLE | Service temporarily unavailable |

## Rate Limiting

- **Standard Rate Limit**: 200 requests per 15 minutes per IP
- **Authenticated Rate Limit**: 500 requests per 15 minutes per user
- **Admin Rate Limit**: 1000 requests per 15 minutes per admin

## Webhooks

### Booking Events

#### booking.created
Triggered when a new booking is created.

**Payload:**
```json
{
  "event": "booking.created",
  "data": {
    "bookingId": 1,
    "propertyId": 1,
    "guestId": 2,
    "hostId": 1,
    "checkIn": "2024-02-01",
    "checkOut": "2024-02-03",
    "totalPrice": 300
  },
  "timestamp": "2024-01-15T10:30:00Z"
}
```

#### booking.confirmed
Triggered when a booking is confirmed.

#### booking.cancelled
Triggered when a booking is cancelled.

### Payment Events

#### payment.completed
Triggered when a payment is completed.

#### payment.failed
Triggered when a payment fails.

## SDKs and Libraries

### JavaScript/TypeScript

```bash
npm install mira-api-sdk
```

```javascript
import { MiraAPI } from 'mira-api-sdk';

const api = new MiraAPI({
  baseURL: 'https://api.mira.com/api/v1',
  apiKey: 'your-api-key'
});

// Get properties
const properties = await api.getProperties({
  location: 'Miami',
  minPrice: 100,
  maxPrice: 500
});

// Create booking
const booking = await api.createBooking({
  propertyId: 1,
  checkIn: '2024-02-01',
  checkOut: '2024-02-03',
  guests: 2
});
```

### Python

```bash
pip install mira-api-python
```

```python
from mira_api import MiraAPI

api = MiraAPI(
    base_url='https://api.mira.com/api/v1',
    api_key='your-api-key'
)

# Get properties
properties = api.get_properties(
    location='Miami',
    min_price=100,
    max_price=500
)

# Create booking
booking = api.create_booking(
    property_id=1,
    check_in='2024-02-01',
    check_out='2024-02-03',
    guests=2
)
```

## Testing

### Testing Environment

- **Base URL**: `https://api-staging.mira.com/api/v1`
- **Test Data**: Use test API keys for testing
- **Rate Limits**: Higher limits for testing

### Test API Key

```http
Authorization: Bearer test_api_key_here
```

## Support

- **Documentation**: https://docs.mira.com/api
- **Support Email**: api-support@mira.com
- **Status Page**: https://status.mira.com
- **GitHub Issues**: https://github.com/mira/api/issues

## Changelog

### v1.2.0 (2024-01-15)
- Added enhanced AI endpoints
- Improved error handling
- Added webhook support

### v1.1.0 (2024-01-01)
- Added subscription endpoints
- Enhanced search capabilities
- Improved performance

### v1.0.0 (2023-12-01)
- Initial API release
- Core functionality implemented
- Authentication and authorization
