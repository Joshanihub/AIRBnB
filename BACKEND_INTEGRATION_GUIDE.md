# 🛠️ Backend Integration Guide

**For Frontend Developers** - How to integrate with the backend APIs

---

## 🚀 Quick Start

### 1. Set API URL
```typescript
// src/services/real-api.ts or similar

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
```

### 2. Get Auth Token
```typescript
// From Supabase Auth
const { data: { session } } = await supabase.auth.getSession();
const token = session?.access_token;
```

### 3. Make Requests
```typescript
const response = await fetch(`${API_URL}/bookings`, {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

---

## 📋 Available Endpoints

### Users
```
GET    /users/profile            - Get current user profile
PATCH  /users/profile            - Update profile
POST   /users/upgrade-to-host    - Upgrade to HOST role
GET    /users/stats              - Get user statistics
PATCH  /users/two-factor         - Enable/disable 2FA
DELETE /users/account            - Deactivate account
GET    /users/search             - Search users (admin only)
```

### Rooms
```
GET    /rooms/search                 - Search rooms with filters
GET    /rooms/:id                    - Get room details
POST   /rooms                        - Create new room
PATCH  /rooms/:id                    - Update room
DELETE /rooms/:id                    - Delete room
POST   /rooms/:id/publish            - Publish room
POST   /rooms/:id/unpublish          - Unpublish room
GET    /rooms/host/my-rooms          - Get host's rooms
POST   /rooms/:id/images             - Add room images
DELETE /rooms/images/:imageId        - Delete room image
```

### Bookings
```
POST   /bookings                              - Create booking
GET    /bookings/:id                         - Get booking details
GET    /bookings/user                        - Get user's bookings
GET    /bookings/host                        - Get host's bookings (as host)
PATCH  /bookings/:id/status                  - Update booking status
DELETE /bookings/:id                         - Cancel booking
GET    /bookings/check-availability?...      - Check room availability
```

### Payments
```
POST   /payments/initiate            - Initiate M-Pesa payment
GET    /payments/:id                 - Get payment details
POST   /payments/callback            - Webhook callback
GET    /payments/booking/:id         - Get booking payment
GET    /payments/validate-phone/:phone - Validate phone
POST   /payments/simulate            - Simulate payment (dev only)
GET    /payments/generate-invoice/:id - Generate invoice
```

### Reviews
```
POST   /reviews                          - Create review
GET    /reviews/rooms/:roomId            - Get room reviews
GET    /reviews/rooms/:roomId/distribution - Rating distribution
GET    /reviews/users/:userId            - Get user's reviews
GET    /reviews/:id                      - Get review details
PATCH  /reviews/:id                      - Update review
DELETE /reviews/:id                      - Delete review
```

### Messages
```
POST   /messages                              - Send message
GET    /messages/conversations               - Get conversations
GET    /messages/:otherUserId                - Get chat history
GET    /messages/unread-count                - Get unread count
PATCH  /messages/:conversationId/read        - Mark as read
DELETE /messages/:messageId                  - Delete message
GET    /messages/:otherUserId/search?query=  - Search messages
GET    /messages/message/:messageId          - Get message details
POST   /messages/block                       - Block user
POST   /messages/unblock                     - Unblock user
GET    /messages/block/list                  - Get blocked users
```

### Notifications (Optional)
```
GET    /notifications                   - Get notifications
GET    /notifications/unread-count      - Get unread count
PATCH  /notifications/:id/read          - Mark as read
PATCH  /notifications/read-all          - Mark all as read
DELETE /notifications/:id               - Delete notification
```

### Admin
```
GET    /admin/stats              - Platform statistics
GET    /admin/users              - List all users
GET    /admin/bookings           - List all bookings
GET    /admin/payments           - List all payments
GET    /admin/rooms              - List all rooms
POST   /admin/users/:id/deactivate   - Deactivate user
POST   /admin/users/:id/activate     - Activate user
POST   /admin/rooms/:id/ban          - Ban room
POST   /admin/rooms/:id/unban        - Unban room
POST   /admin/reviews/:id/hide       - Hide review
POST   /admin/reviews/:id/unhide     - Unhide review
GET    /admin/analytics/payments     - Payment analytics
GET    /admin/analytics/bookings     - Booking analytics
```

---

## 🔑 Authentication

All endpoints (except health check) require JWT token:

```typescript
const headers = {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
};
```

### Get Token
```typescript
// From Supabase
const { data: { session } } = await supabase.auth.getSession();
const token = session?.access_token;

// Or from sign up/sign in
const { data } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password'
});
const token = data.session?.access_token;
```

---

## 📦 Example Requests

### Search Rooms
```typescript
const response = await fetch(
  `${API_URL}/rooms/search?location=Nairobi&min_price=5000&max_price=15000`,
  { headers }
);
const { rooms } = await response.json();
```

### Create Booking
```typescript
const response = await fetch(`${API_URL}/bookings`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    room_id: 123,
    check_in: '2026-06-10',
    check_out: '2026-06-15',
    total_amount: 25000
  })
});
const { booking } = await response.json();
```

### Send Message
```typescript
const response = await fetch(`${API_URL}/messages`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    recipient_id: 5,
    content: 'Hi! I am interested in your listing.'
  })
});
const { message } = await response.json();
```

### Get Conversations
```typescript
const response = await fetch(`${API_URL}/messages/conversations`, { headers });
const { conversations } = await response.json();
// Returns: [{ id, unread_count, last_message, other_user }, ...]
```

### Initiate Payment
```typescript
const response = await fetch(`${API_URL}/payments/initiate`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    booking_id: 123,
    phone_number: '+254712345678',
    amount: 25000
  })
});
const { payment } = await response.json();
```

### Get Notifications
```typescript
const response = await fetch(`${API_URL}/notifications`, { headers });
const { notifications, total } = await response.json();
```

---

## ⚡ Error Handling

```typescript
const response = await fetch(`${API_URL}/bookings`, {
  method: 'POST',
  headers,
  body: JSON.stringify(bookingData)
});

if (!response.ok) {
  const error = await response.json();
  console.error(`Error (${response.status}):`, error.error);

  if (response.status === 400) {
    // Bad request - validation error
  } else if (response.status === 401) {
    // Unauthorized - need to log in
  } else if (response.status === 403) {
    // Forbidden - don't have permission
  } else if (response.status === 404) {
    // Not found
  } else if (response.status === 409) {
    // Conflict - business rule violation
  }
}

const data = await response.json();
```

---

## 🔄 State Management Example

```typescript
// Using React hooks
import { useState, useEffect } from 'react';

export function useRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const search = async (filters) => {
    setLoading(true);
    try {
      const params = new URLSearchParams(filters);
      const response = await fetch(`${API_URL}/rooms/search?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const { rooms } = await response.json();
      setRooms(rooms);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { rooms, loading, error, search };
}
```

---

## 🧪 Testing Endpoints

### Using curl
```bash
# Get rooms
curl -X GET "http://localhost:3000/api/v1/rooms/search" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create booking
curl -X POST "http://localhost:3000/api/v1/bookings" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "room_id": 1,
    "check_in": "2026-06-10",
    "check_out": "2026-06-15",
    "total_amount": 25000
  }'

# Send message
curl -X POST "http://localhost:3000/api/v1/messages" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "recipient_id": 5,
    "content": "Hi!"
  }'
```

### Using Postman
1. Create collection: "AIRBnB API"
2. Set base URL: `{{API_URL}}`
3. Create authorization header: `Authorization: Bearer {{TOKEN}}`
4. Create requests for each endpoint

---

## 🌐 Environment Variables

```env
# .env.local or .env.production
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1     # Development
NEXT_PUBLIC_API_URL=https://api.example.com/api/v1   # Production

NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

---

## 🔒 Security Tips

1. **Never expose token in client-side code**
   ```typescript
   // ❌ Don't do this
   const token = 'eyJhbGci...'; // In source code

   // ✅ Do this
   const token = await getTokenFromSupabase();
   ```

2. **Always validate on backend** (server doesn't trust client)
   ```typescript
   // Frontend sends booking request
   // Backend verifies:
   // - User exists
   // - Room exists
   // - Dates are valid
   // - Room is available
   // - Booking doesn't cross 90 days
   ```

3. **Use HTTPS in production**
   ```typescript
   const isProduction = process.env.NODE_ENV === 'production';
   const API_URL = isProduction ? process.env.NEXT_PUBLIC_API_URL : '...';
   ```

4. **Handle token refresh**
   ```typescript
   // Supabase automatically refreshes tokens
   // But implement fallback for edge cases
   ```

---

## 📚 Documentation

For detailed API documentation, see:
- [MESSAGING_API.md](./MESSAGING_API.md) - Messaging endpoints
- [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) - All features
- [OPTIONAL_FEATURES.md](./OPTIONAL_FEATURES.md) - Notifications, jobs

---

## 🚀 Next Steps

1. **Update your API client** with the correct API_URL
2. **Implement authentication** with Supabase
3. **Create UI components** for each major flow (booking, messaging, etc.)
4. **Test endpoints** using curl or Postman
5. **Handle errors** gracefully in UI
6. **Deploy frontend** to Vercel/Netlify

---

**Ready to integrate?** Start with any endpoint above! 🎉
