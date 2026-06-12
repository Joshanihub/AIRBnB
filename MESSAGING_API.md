# 💬 Messaging API Documentation

## Overview

The Messaging API enables real-time one-to-one communication between users. Hosts and clients can communicate about bookings, inquiries, and coordination. The system includes conversation management, message search, and user blocking capabilities.

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Core Concepts](#core-concepts)
3. [API Endpoints](#api-endpoints)
4. [Examples](#examples)
5. [Error Handling](#error-handling)
6. [Rate Limiting](#rate-limiting)

---

## Authentication

All messaging endpoints require JWT authentication via the `Authorization: Bearer <token>` header.

**Header Format**:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Core Concepts

### Conversations
- **Definition**: A conversation is a two-way exchange between two users
- **ID Format**: `{user_1_id}-{user_2_id}` (always ordered, e.g., "1-5")
- **Automatic**: Conversations are created automatically when the first message is sent
- **Persistence**: Historical conversations are retained

### Messages
- **Content**: Text-based, up to 5000 characters
- **Status**: Messages have read/unread status
- **Timestamps**: All messages include creation timestamps
- **Soft Delete**: Deleted messages show as "[deleted]"

### Blocking
- **Purpose**: Prevent specific users from sending messages
- **Bilateral**: Only affects one direction (A blocks B, but B can still message A)
- **Persistence**: Block status remains until unblocked

---

## API Endpoints

### Send Message
**POST** `/api/v1/messages`

Send a new message to another user.

**Request**:
```json
{
  "recipient_id": 5,
  "content": "Hi! I'm interested in your listing. Can you tell me more about the amenities?"
}
```

**Response (201 Created)**:
```json
{
  "success": true,
  "message": {
    "id": 42,
    "sender_id": 1,
    "recipient_id": 5,
    "conversation_id": "1-5",
    "content": "Hi! I'm interested in your listing. Can you tell me more about the amenities?",
    "is_read": false,
    "created_at": "2026-06-03T14:30:00Z"
  }
}
```

**Error Cases**:
- `400 Bad Request` - Empty content, invalid recipient, content > 5000 chars
- `401 Unauthorized` - Missing or invalid token
- `404 Not Found` - Recipient doesn't exist
- `409 Conflict` - Attempting self-message

---

### Get Conversations
**GET** `/api/v1/messages/conversations`

Get all conversations for the current user with unread counts.

**Query Parameters**:
- None required

**Response (200 OK)**:
```json
{
  "success": true,
  "conversations": [
    {
      "id": "1-5",
      "user_1_id": 1,
      "user_2_id": 5,
      "last_message": "When would you like to visit?",
      "last_message_at": "2026-06-03T14:30:00Z",
      "unread_count": 3,
      "other_user": {
        "id": 5,
        "name": "Sarah Host",
        "avatar_url": "https://...",
        "role": "HOST"
      }
    }
  ],
  "total": 1
}
```

**Error Cases**:
- `401 Unauthorized` - Missing or invalid token

---

### Get Conversation Messages
**GET** `/api/v1/messages/:otherUserId`

Fetch all messages in a conversation with a specific user. Automatically marks messages as read.

**Path Parameters**:
- `otherUserId` (required): ID of the other user in the conversation

**Query Parameters**:
- `limit` (optional, default: 50, max: 100): Number of messages to return
- `offset` (optional, default: 0): Number of messages to skip (for pagination)

**Response (200 OK)**:
```json
{
  "success": true,
  "messages": [
    {
      "id": 40,
      "sender_id": 5,
      "recipient_id": 1,
      "conversation_id": "1-5",
      "content": "Hi! I saw your booking inquiry...",
      "is_read": true,
      "created_at": "2026-06-03T13:00:00Z"
    },
    {
      "id": 41,
      "sender_id": 1,
      "recipient_id": 5,
      "conversation_id": "1-5",
      "content": "Yes! When would you like to visit?",
      "is_read": true,
      "created_at": "2026-06-03T13:05:00Z"
    }
  ],
  "total": 2,
  "limit": 50,
  "offset": 0
}
```

**Error Cases**:
- `401 Unauthorized` - Missing or invalid token
- `400 Bad Request` - Invalid otherUserId

---

### Mark Messages as Read
**PATCH** `/api/v1/messages/:conversationId/read`

Mark all unread messages in a conversation as read.

**Path Parameters**:
- `conversationId` (required): Conversation ID (format: "user1-user2")

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Messages marked as read"
}
```

**Error Cases**:
- `401 Unauthorized` - Missing or invalid token

---

### Delete Message
**DELETE** `/api/v1/messages/:messageId`

Delete (soft delete) a message. Only the sender can delete their own messages.

**Path Parameters**:
- `messageId` (required): ID of the message to delete

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "Message deleted"
}
```

**Error Cases**:
- `401 Unauthorized` - Missing or invalid token
- `404 Not Found` - Message doesn't exist
- `403 Forbidden` - Not the message sender

---

### Get Unread Count
**GET** `/api/v1/messages/unread-count`

Get the total number of unread messages across all conversations.

**Response (200 OK)**:
```json
{
  "success": true,
  "unread_count": 5
}
```

---

### Search Messages
**GET** `/api/v1/messages/:otherUserId/search`

Search for messages in a conversation by content.

**Path Parameters**:
- `otherUserId` (required): ID of the other user

**Query Parameters**:
- `query` (required): Search text to find in messages

**Response (200 OK)**:
```json
{
  "success": true,
  "messages": [
    {
      "id": 41,
      "sender_id": 1,
      "recipient_id": 5,
      "conversation_id": "1-5",
      "content": "Yes! When would you like to visit?",
      "is_read": true,
      "created_at": "2026-06-03T13:05:00Z"
    }
  ],
  "total": 1
}
```

**Error Cases**:
- `401 Unauthorized` - Missing or invalid token
- `400 Bad Request` - Empty search query

---

### Get Message by ID
**GET** `/api/v1/messages/message/:messageId`

Fetch a specific message by ID.

**Path Parameters**:
- `messageId` (required): ID of the message

**Response (200 OK)**:
```json
{
  "success": true,
  "message": {
    "id": 42,
    "sender_id": 1,
    "recipient_id": 5,
    "conversation_id": "1-5",
    "content": "Hi! I'm interested in your listing.",
    "is_read": false,
    "created_at": "2026-06-03T14:30:00Z"
  }
}
```

**Error Cases**:
- `404 Not Found` - Message doesn't exist

---

### Block User
**POST** `/api/v1/messages/block`

Block a user from sending you messages.

**Request**:
```json
{
  "blockedUserId": 7
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "User blocked"
}
```

**Error Cases**:
- `401 Unauthorized` - Missing or invalid token
- `400 Bad Request` - Attempting to block yourself

---

### Unblock User
**POST** `/api/v1/messages/unblock`

Unblock a previously blocked user.

**Request**:
```json
{
  "unblockedUserId": 7
}
```

**Response (200 OK)**:
```json
{
  "success": true,
  "message": "User unblocked"
}
```

**Error Cases**:
- `401 Unauthorized` - Missing or invalid token

---

### Get Blocked Users
**GET** `/api/v1/messages/block/list`

Get a list of all users you have blocked.

**Response (200 OK)**:
```json
{
  "success": true,
  "blocked_users": [
    {
      "blocked_user_id": 7,
      "users": {
        "id": 7,
        "name": "John Spam",
        "avatar_url": "https://...",
        "role": "CLIENT"
      }
    }
  ],
  "total": 1
}
```

---

## Examples

### Complete Message Flow

```javascript
// 1. Host receives message from potential guest
const conversation = await fetch('/api/v1/messages/conversations', {
  headers: { 'Authorization': 'Bearer token' }
});

// 2. Get full conversation history
const messages = await fetch('/api/v1/messages/5', {
  headers: { 'Authorization': 'Bearer token' }
});
// Messages are automatically marked as read

// 3. Send reply
const response = await fetch('/api/v1/messages', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer token',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    recipient_id: 5,
    content: 'Yes! The property is available. Would you like to book?'
  })
});

// 4. Search for previous discussion
const searchResults = await fetch('/api/v1/messages/5/search?query=availability', {
  headers: { 'Authorization': 'Bearer token' }
});
```

### Handling Difficult Users

```javascript
// Check blocked users
const blocked = await fetch('/api/v1/messages/block/list', {
  headers: { 'Authorization': 'Bearer token' }
});

// Block a user who's being inappropriate
await fetch('/api/v1/messages/block', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer token',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ blockedUserId: 99 })
});

// Later, unblock them
await fetch('/api/v1/messages/unblock', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer token',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ unblockedUserId: 99 })
});
```

---

## Error Handling

All errors follow this format:

```json
{
  "error": "Message content cannot be empty"
}
```

### Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Missing/invalid token |
| 403 | Forbidden - Don't have permission |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Business rule violation |
| 500 | Server Error |

---

## Rate Limiting

Messaging endpoints use standard rate limiting:
- **General**: 100 requests per minute per user
- **Strict** (auth): Applied to all endpoints

Exceeding limits returns `429 Too Many Requests`.

---

## Database Schema

### messages table
```sql
CREATE TABLE messages (
  id BIGSERIAL PRIMARY KEY,
  sender_id BIGINT NOT NULL REFERENCES users(id),
  recipient_id BIGINT NOT NULL REFERENCES users(id),
  conversation_id TEXT NOT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for performance
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_recipient_id ON messages(recipient_id);
CREATE INDEX idx_messages_is_read ON messages(is_read);
```

### blocked_users table
```sql
CREATE TABLE blocked_users (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id),
  blocked_user_id BIGINT NOT NULL REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_id, blocked_user_id)
);

-- Index for fast lookups
CREATE INDEX idx_blocked_users_user_id ON blocked_users(user_id);
```

---

## Real-Time Features (Optional)

To enable real-time messaging, subscribe to Supabase realtime:

```javascript
const channel = supabase
  .channel('messages:public')
  .on(
    'postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'messages' },
    (payload) => {
      console.log('New message:', payload.new);
      // Update UI with new message
    }
  )
  .subscribe();
```

---

## Frontend Integration Example

### React Hook for Messaging

```typescript
import { useEffect, useState } from 'react';
import { useAuth } from './useAuth';

export function useMessaging(otherUserId: number) {
  const { token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMessages = async () => {
    setLoading(true);
    const res = await fetch(`/api/v1/messages/${otherUserId}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setMessages(data.messages);
    setLoading(false);
  };

  const sendMessage = async (content: string) => {
    const res = await fetch('/api/v1/messages', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ recipient_id: otherUserId, content })
    });
    const data = await res.json();
    setMessages([...messages, data.message]);
  };

  useEffect(() => {
    fetchMessages();
  }, [otherUserId]);

  return { messages, loading, sendMessage, refetch: fetchMessages };
}
```

---

## Best Practices

1. **Mark as Read**: Always fetch conversation to mark messages as read
2. **Paginate**: Use limit/offset for large conversations
3. **Search**: Help users find past discussions using search
4. **Block**: Provide UI for blocking inappropriate users
5. **Timestamps**: Display message timestamps in local timezone
6. **Error Handling**: Always check response.success and handle errors
7. **Rate Limiting**: Implement client-side debouncing for message sending

---

## Support

For issues or questions:
1. Check the examples section
2. Review error codes for specific problems
3. Check backend logs for detailed errors
4. Test endpoints using Postman or curl

**Example curl request**:
```bash
curl -X POST http://localhost:3000/api/v1/messages \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"recipient_id": 5, "content": "Hello!"}'
```

---

**API Version**: 1.0
**Last Updated**: June 3, 2026
**Status**: Production Ready ✅
