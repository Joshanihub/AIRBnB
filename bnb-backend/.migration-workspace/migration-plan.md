# Complete Supabase to Prisma Migration Plan

## Executive Summary

This document provides a comprehensive analysis and implementation plan for migrating all remaining backend services from Supabase to Prisma ORM with Neon PostgreSQL. The migration covers **15 service files** with approximately **5,000+ lines of database interaction code**.

**Current Status:**
- ✅ **Already Migrated:** users.service.ts, auth.service.ts, auth-password.service.ts, notifications.service.ts, favorites.service.ts, prisma.service.ts
- 🔄 **Remaining:** 13 services (rooms, bookings, reviews, payments, messages, search, recommendations, subscriptions, admin, super-admin, HostService, scheduled-jobs, and supabase-auth.service.ts deletion)

---

## 1. Service Analysis by Complexity

### 1.1 High Complexity Services (Tier 1)

#### **rooms.service.ts** (14,919 bytes, ~18 Supabase queries)
- **Complexity:** HIGH - Complex search filters, nested joins, image management
- **Key Challenges:**
  - `searchRooms()`: Multiple optional filters (location, price range, capacity, amenities, category, property_type), JSONB array containment for amenities
  - Nested selects with joins: `host:profiles!host_id`, `images:room_images`, `reviews`
  - Image array in Prisma schema vs separate `room_images` table pattern in old code
  - Field mapping: `room_images` table → `images` String[] in Prisma schema
- **Migration Pattern:**
  ```typescript
  // OLD: Supabase
  const { data, error } = await supabaseAdmin
    .from('rooms')
    .select('*, host:profiles!host_id(id, full_name), images:room_images(url, is_primary)')
    .eq('status', 'PUBLISHED')
    .gte('price_per_night', minPrice)
    .contains('amenities', ['wifi', 'parking']);
  
  // NEW: Prisma
  const rooms = await prisma.room.findMany({
    where: {
      status: 'PUBLISHED',
      pricePerNight: { gte: minPrice },
      amenities: { hasEvery: ['wifi', 'parking'] }
    },
    include: {
      host: { select: { id: true, name: true } }
    }
  });
  ```

#### **bookings.service.ts** (14,599 bytes, ~15 Supabase queries)
- **Complexity:** HIGH - Date overlap validation, state machines, nested relations
- **Key Challenges:**
  - `checkAvailability()`: Complex date overlap logic across multiple bookings
  - `getHostBookings()`: Filter by `room.host_id` via inner join: `.eq('room.host_id', hostId)`
  - State machine validation in `updateBookingStatus()`
  - Transaction-like validation in `createBooking()`
- **Migration Pattern:**
  ```typescript
  // OLD: Supabase inner join
  .select('*, room:rooms!inner(id, host_id)')
  .eq('room.host_id', hostId)
  
  // NEW: Prisma nested where
  where: {
    room: { hostId: hostId }
  },
  include: { room: true, guest: true }
  ```

#### **super-admin.service.ts** (19,427 bytes, ~20+ queries)
- **Complexity:** HIGH - Largest service, multiple aggregations, system-wide operations
- **Key Challenges:**
  - Multiple count aggregations across different tables
  - Platform settings with fallback to defaults
  - Pagination with `.range(offset, offset + limit - 1)`
  - Host approval field not in Prisma schema (`host_approved`)
- **Migration Pattern:**
  ```typescript
  // OLD: Supabase range pagination
  .range(offset, offset + limit - 1)
  
  // NEW: Prisma pagination
  skip: offset,
  take: limit
  ```

### 1.2 Medium Complexity Services (Tier 2)

#### **messages.service.ts** (13,123 bytes, ~16 queries)
- **Complexity:** MEDIUM - Conversation management, unread counts, soft deletes
- **Key Challenges:**
  - **CRITICAL:** `conversations` table not in Prisma schema - needs to be added
  - **CRITICAL:** `blocked_users` table not in Prisma schema - needs to be added
  - `getOrCreateConversation()`: Upsert pattern with sorted participant IDs
  - Subqueries for unread counts and last message
- **Schema Updates Needed:**
  ```prisma
  model Conversation {
    id                String    @id @default(uuid())
    participantOneId  String    @map("participant_one_id")
    participantTwoId  String    @map("participant_two_id")
    lastMessageAt     DateTime? @map("last_message_at")
    bookingId         String?   @map("booking_id")
    createdAt         DateTime  @default(now()) @map("created_at")
    
    participantOne    User      @relation("ConversationParticipantOne", fields: [participantOneId], references: [id])
    participantTwo    User      @relation("ConversationParticipantTwo", fields: [participantTwoId], references: [id])
    messages          Message[]
    
    @@unique([participantOneId, participantTwoId])
    @@map("conversations")
  }
  
  model BlockedUser {
    id         String   @id @default(uuid())
    blockerId  String   @map("blocker_id")
    blockedId  String   @map("blocked_id")
    createdAt  DateTime @default(now()) @map("created_at")
    
    blocker    User     @relation("BlockerUsers", fields: [blockerId], references: [id])
    blocked    User     @relation("BlockedUsers", fields: [blockedId], references: [id])
    
    @@unique([blockerId, blockedId])
    @@map("blocked_users")
  }
  ```

#### **reviews.service.ts** (13,001 bytes, ~12 queries)
- **Complexity:** MEDIUM - Aggregate calculations, AI sentiment analysis integration
- **Key Challenges:**
  - `updateRoomRating()`: Aggregate all reviews, calculate average, update room
  - AI service integration for sentiment analysis
  - Field mapping: `is_visible` → `status` (ReviewStatus enum: PUBLISHED/HIDDEN)
  - User data join: `users:user_id(name, profile_picture_url)`
- **Migration Pattern:**
  ```typescript
  // OLD: Manual aggregate
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  
  // NEW: Prisma aggregate
  const { _avg, _count } = await prisma.review.aggregate({
    where: { roomId, status: 'PUBLISHED' },
    _avg: { rating: true },
    _count: true
  });
  await prisma.room.update({
    where: { id: roomId },
    data: { avgRating: _avg.rating, reviewCount: _count }
  });
  ```

#### **admin.service.ts** (14,618 bytes, ~15 queries)
- **Complexity:** MEDIUM - Platform statistics, expense management
- **Key Challenges:**
  - Multiple count queries with filters
  - Sum aggregations for revenue
  - Expense categories with fallback data
  - Profile table usage: `profiles` table exists in schema but methods use it alongside `users`
- **Migration Pattern:**
  ```typescript
  // OLD: Manual count
  const { data } = await supabaseAdmin.from('profiles').select('id', { count: 'exact' });
  
  // NEW: Prisma count
  const totalUsers = await prisma.user.count();
  ```

#### **HostService.ts** (13,000 bytes, ~15 queries)
- **Complexity:** MEDIUM - Static class, co-host management, earnings calculations
- **Key Challenges:**
  - Static class instead of singleton instance
  - Complex earnings calculation with date filtering
  - Co-host permissions and invitations (tables exist in schema)
  - AI service integration for pricing suggestions
- **Notes:** Class structure is different (static methods), but migration pattern is the same

### 1.3 Low Complexity Services (Tier 3)

#### **payments.service.ts** (10,276 bytes, ~10 queries)
- **Complexity:** MEDIUM-LOW - Simpler queries but critical business logic
- **Key Challenges:**
  - M-Pesa integration (external, not DB-related)
  - Field mapping: `mpesa_transaction_id` → `providerRef`, `checkout_request_id` → needs field added or use providerRef
  - Status enum mapping: 'paid' string → PaymentStatus.COMPLETED
- **Schema Update Needed:**
  ```prisma
  // Add to Payment model:
  checkoutRequestId String? @map("checkout_request_id")
  paidAt            DateTime? @map("paid_at")
  errorMessage      String? @map("error_message")
  ```

#### **scheduled-jobs.service.ts** (9,979 bytes, ~12 queries)
- **Complexity:** MEDIUM-LOW - Background jobs, date filtering
- **Key Challenges:**
  - Date comparisons: `.eq('check_in', tomorrowDate)` for exact date match
  - Calls `notificationsService.clearOldNotifications()` which doesn't exist yet
  - Failed payment retry logic needs `retry_count` field in Payment model
- **Schema Updates Needed:**
  ```prisma
  // Add to Payment model:
  retryCount   Int @default(0) @map("retry_count")
  errorMessage String? @map("error_message")
  ```

#### **recommendations.service.ts** (5,931 bytes, ~4 queries)
- **Complexity:** LOW-MEDIUM - AI-driven recommendations
- **Key Challenges:**
  - Complex preference derivation logic (mostly in-memory)
  - Nested filtering: bookings → rooms → category/location
  - Fallback to top-rated rooms
- **Migration Pattern:** Straightforward Prisma queries with includes

#### **subscriptions.service.ts** (5,017 bytes, ~6 queries)
- **Complexity:** LOW - Simple CRUD with fallback data
- **Key Challenges:**
  - Subscription plan details not in schema (max_rooms, features)
  - Graceful error handling for missing tables
  - Upsert pattern for upgrade/downgrade
- **Schema Update Needed:**
  ```prisma
  model SubscriptionPlanDetails {
    id         String   @id
    plan       SubscriptionPlan
    name       String
    price      Decimal  @db.Decimal(10, 2)
    maxRooms   Int      @map("max_rooms")
    features   String[]
    
    @@map("subscription_plans")
  }
  ```

#### **search.service.ts** (934 bytes, ~1 query)
- **Complexity:** VERY LOW - Single query to non-existent table
- **Key Challenges:** None - already handles missing table gracefully
- **Action:** Verify error handling, possibly add OutcomeCategory to schema if needed

---

## 2. Field Mapping Reference

### 2.1 Common Field Mappings (snake_case → camelCase)

| Supabase Field | Prisma Field | Notes |
|----------------|--------------|-------|
| `user_id` | `userId` | Universal |
| `guest_id` | `guestId` | In bookings |
| `host_id` | `hostId` | In rooms, bookings |
| `room_id` | `roomId` | Universal |
| `booking_id` | `bookingId` | Universal |
| `check_in` | `checkIn` | Date field |
| `check_out` | `checkOut` | Date field |
| `price_per_night` | `pricePerNight` | Decimal |
| `total_price` | `totalPrice` | Decimal |
| `total_amount` | `totalPrice` | Bookings use totalPrice |
| `max_guests` | `maxGuests` | Integer |
| `avg_rating` | `avgRating` | Decimal |
| `review_count` | `reviewCount` | Integer |
| `is_active` | `isActive` | Boolean |
| `is_read` | `isRead` | Messages |
| `is_primary` | `isPrimary` | Images (in array now) |
| `created_at` | `createdAt` | DateTime |
| `updated_at` | `updatedAt` | DateTime |
| `full_name` | `name` | User model |
| `phone_number` | `phone` | User model |
| `profile_picture_url` | `avatar` | User model |

### 2.2 Special Mappings

#### Room Images
- **OLD:** Separate `room_images` table with columns: `id`, `room_id`, `url`, `is_primary`
- **NEW:** `images` String[] array in Room model
- **Migration:** First image in array is considered primary

#### Review Visibility
- **OLD:** `is_visible` Boolean (true = visible, false = hidden)
- **NEW:** `status` ReviewStatus enum (`PUBLISHED` | `HIDDEN`)
- **Mapping:** `is_visible: true` → `status: 'PUBLISHED'`, `is_visible: false` → `status: 'HIDDEN'`

#### Payment Fields
- **OLD:** `mpesa_transaction_id`, `checkout_request_id`, `paid_at`, `error_message`
- **NEW:** Need to add these to schema or use `providerRef` for transaction ID
- **Status:** 'paid' string → `PaymentStatus.COMPLETED`, 'pending' → `PaymentStatus.PENDING`

#### Booking Status
- **Values:** `PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`, `CHECKED_IN`, `CHECKED_OUT`
- **Note:** Old code uses both `COMPLETED` and `CHECKED_OUT` - need to standardize

---

## 3. Prisma Query Patterns

### 3.1 Basic CRUD

```typescript
// CREATE
const room = await prisma.room.create({
  data: {
    hostId: userId,
    title: 'Cozy Apartment',
    pricePerNight: 5000,
    status: 'DRAFT'
  }
});

// READ with nested relations
const room = await prisma.room.findUnique({
  where: { id: roomId },
  include: {
    host: { select: { id: true, name: true, avatar: true } },
    reviews: { where: { status: 'PUBLISHED' } }
  }
});

// UPDATE
const updated = await prisma.room.update({
  where: { id: roomId },
  data: { status: 'PUBLISHED' }
});

// DELETE
await prisma.room.delete({
  where: { id: roomId }
});
```

### 3.2 Filtering and Search

```typescript
// Multiple filters
const rooms = await prisma.room.findMany({
  where: {
    status: 'PUBLISHED',
    isActive: true,
    pricePerNight: {
      gte: minPrice,
      lte: maxPrice
    },
    maxGuests: { gte: guestCount },
    location: { contains: searchLocation, mode: 'insensitive' },
    amenities: { hasEvery: ['wifi', 'parking'] } // JSONB array
  },
  include: {
    host: { select: { id: true, name: true } }
  },
  orderBy: { avgRating: 'desc' },
  skip: offset,
  take: limit
});
```

### 3.3 Aggregations

```typescript
// Count
const count = await prisma.booking.count({
  where: { status: 'CONFIRMED' }
});

// Aggregate
const { _sum, _avg, _count } = await prisma.payment.aggregate({
  where: { status: 'COMPLETED' },
  _sum: { amount: true },
  _avg: { amount: true },
  _count: true
});

// Group by (requires raw query or multiple queries)
const statusCounts = await prisma.booking.groupBy({
  by: ['status'],
  _count: true
});
```

### 3.4 Date Filtering

```typescript
// Date range
const bookings = await prisma.booking.findMany({
  where: {
    checkIn: {
      gte: startDate,
      lt: endDate
    }
  }
});

// Check for overlapping bookings
const conflicts = await prisma.booking.findMany({
  where: {
    roomId: roomId,
    status: { in: ['PENDING', 'CONFIRMED', 'CHECKED_IN'] },
    AND: [
      { checkIn: { lt: newCheckOut } },
      { checkOut: { gt: newCheckIn } }
    ]
  }
});
```

### 3.5 Nested Relations

```typescript
// Filter by nested field
const bookings = await prisma.booking.findMany({
  where: {
    room: { hostId: userId } // Get all bookings for this host's rooms
  },
  include: {
    room: { select: { id: true, title: true } },
    guest: { select: { id: true, name: true, email: true } }
  }
});
```

---

## 4. Schema Updates Needed

### 4.1 Add Missing Tables

```prisma
// Add to schema.prisma

model Conversation {
  id                String    @id @default(uuid())
  participantOneId  String    @map("participant_one_id")
  participantTwoId  String    @map("participant_two_id")
  lastMessageAt     DateTime? @map("last_message_at")
  bookingId         String?   @map("booking_id")
  createdAt         DateTime  @default(now()) @map("created_at")
  
  participantOne    User      @relation("ConversationParticipantOne", fields: [participantOneId], references: [id], onDelete: Cascade)
  participantTwo    User      @relation("ConversationParticipantTwo", fields: [participantTwoId], references: [id], onDelete: Cascade)
  
  @@unique([participantOneId, participantTwoId])
  @@index([participantOneId])
  @@index([participantTwoId])
  @@map("conversations")
}

model BlockedUser {
  id         String   @id @default(uuid())
  blockerId  String   @map("blocker_id")
  blockedId  String   @map("blocked_id")
  createdAt  DateTime @default(now()) @map("created_at")
  
  blocker    User     @relation("BlockerUsers", fields: [blockerId], references: [id], onDelete: Cascade)
  blocked    User     @relation("BlockedUsers", fields: [blockedId], references: [id], onDelete: Cascade)
  
  @@unique([blockerId, blockedId])
  @@index([blockerId])
  @@index([blockedId])
  @@map("blocked_users")
}

model OutcomeCategory {
  id        String   @id @default(uuid())
  name      String
  createdAt DateTime @default(now()) @map("created_at")
  
  @@map("outcome_categories")
}

model SubscriptionPlanDetails {
  id         String   @id
  plan       SubscriptionPlan
  name       String
  price      Decimal  @db.Decimal(10, 2)
  maxRooms   Int      @map("max_rooms")
  features   String[]
  
  @@map("subscription_plans")
}
```

### 4.2 Add Missing Fields

```prisma
// Update Payment model
model Payment {
  // ... existing fields ...
  checkoutRequestId String?   @map("checkout_request_id")
  paidAt            DateTime? @map("paid_at")
  errorMessage      String?   @map("error_message")
  retryCount        Int       @default(0) @map("retry_count")
}

// Update Message model - link to conversation
model Message {
  // ... existing fields ...
  conversation      Conversation @relation(fields: [conversationId], references: [id], onDelete: Cascade)
  
  @@index([conversationId])
}

// Update User model - add conversation and blocked user relations
model User {
  // ... existing fields ...
  conversationsAsParticipantOne Conversation[] @relation("ConversationParticipantOne")
  conversationsAsParticipantTwo Conversation[] @relation("ConversationParticipantTwo")
  blockerRelations              BlockedUser[]  @relation("BlockerUsers")
  blockedByRelations            BlockedUser[]  @relation("BlockedUsers")
}
```

### 4.3 Add Missing Methods

```typescript
// notifications.service.ts
async clearOldNotifications(days: number): Promise<number> {
  const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const { count } = await prisma.notification.deleteMany({
    where: {
      createdAt: { lt: cutoffDate }
    }
  });
  return count;
}
```

---

## 5. Migration Grouping Strategy

### Phase 1: Core Business Services (FEAT-001)
**Priority: CRITICAL** | **Estimated Effort: 8-12 hours**

Services: `rooms.service.ts`, `bookings.service.ts`, `reviews.service.ts`, `payments.service.ts`

**Rationale:** These services handle the core user journey (search → book → pay → review). They must be migrated first as they're the most used and critical for platform operation.

**Risk Level:** HIGH - These are complex services with many edge cases. Thorough testing required.

### Phase 2: User Interactions (FEAT-002)
**Priority: HIGH** | **Estimated Effort: 4-6 hours**

Services: `messages.service.ts`, `notifications.service.ts` (verify), `favorites.service.ts` (verify), `search.service.ts`

**Rationale:** Messaging and notifications are important but secondary features. Can be migrated after core services are stable. Two services already migrated (notifications, favorites) - just need verification.

**Risk Level:** MEDIUM - Requires schema updates for conversations and blocked users.

### Phase 3: Admin & Host Features (FEAT-003)
**Priority: MEDIUM** | **Estimated Effort: 8-10 hours**

Services: `admin.service.ts`, `super-admin.service.ts`, `HostService.ts`, `recommendations.service.ts`, `subscriptions.service.ts`

**Rationale:** Admin and host features are used by fewer users (hosts and admins only). Can be migrated after user-facing features are stable.

**Risk Level:** MEDIUM - Large services but simpler query patterns. Requires thorough testing of aggregations.

### Phase 4: Background Jobs & Cleanup (FEAT-004)
**Priority: LOW** | **Estimated Effort: 4-6 hours**

Services: `scheduled-jobs.service.ts`

Infrastructure: Remove Supabase dependencies, clean up imports, final verification

**Rationale:** Background jobs can be temporarily disabled if needed. Final cleanup can be done after all services are migrated.

**Risk Level:** LOW - Mostly date filtering and simple queries.

---

## 6. Testing Strategy

### 6.1 Unit Testing (Per Service)
- Test each migrated method in isolation
- Mock Prisma client using jest.mock()
- Verify correct Prisma queries are generated
- Test error handling and edge cases

### 6.2 Integration Testing
- Use existing `tests/integration.test.ts`
- Test full API endpoints after each FEAT migration
- Verify response structure matches pre-migration responses
- Test authentication and authorization

### 6.3 Manual Testing Checklist

#### After FEAT-001 (Core Services):
- [ ] Search for rooms with various filters
- [ ] Create a room as a host
- [ ] Create a booking as a guest
- [ ] Check availability validation (prevent double-booking)
- [ ] Process a payment
- [ ] Confirm booking after payment
- [ ] Leave a review after checkout
- [ ] Verify room rating updates after review

#### After FEAT-002 (User Interactions):
- [ ] Send a message between users
- [ ] Get conversation list with unread counts
- [ ] Mark messages as read
- [ ] Save/unsave favorite rooms
- [ ] Receive booking confirmation notification
- [ ] Receive payment confirmation notification

#### After FEAT-003 (Admin & Host):
- [ ] View platform statistics as admin
- [ ] List all users/bookings/payments as admin
- [ ] Ban/unban a room as admin
- [ ] View earnings as host
- [ ] Invite a co-host
- [ ] Get AI pricing suggestions
- [ ] Upgrade subscription plan

#### After FEAT-004 (Background Jobs):
- [ ] Run scheduled job to cancel expired bookings
- [ ] Run scheduled job to send booking reminders
- [ ] Verify old notifications are cleaned up
- [ ] Verify failed payments are retried

### 6.4 Performance Testing
- Compare query execution times before/after migration
- Monitor database connection pool usage
- Verify N+1 query issues are avoided with proper `include` usage

---

## 7. Risk Mitigation

### 7.1 High-Risk Areas

1. **Date Overlap Logic in Bookings**
   - Risk: Incorrect overlap detection could allow double-booking
   - Mitigation: Extensive testing with various date combinations, add database constraints

2. **Aggregate Calculations (Reviews, Payments)**
   - Risk: Incorrect averages or sums could misreport data
   - Mitigation: Compare aggregates before/after migration, add unit tests

3. **State Machine Transitions (Bookings, Payments)**
   - Risk: Invalid state transitions could corrupt data
   - Mitigation: Preserve exact validation logic, add state transition tests

4. **Nested Relation Queries**
   - Risk: Missing includes could break API responses
   - Mitigation: Compare JSON responses before/after, document all expected fields

### 7.2 Schema Inconsistencies

**Issue:** Some fields referenced in services don't exist in Prisma schema
- `host_approved` (super-admin service)
- `conversations` and `blocked_users` tables (messages service)
- Payment fields: `checkout_request_id`, `paid_at`, `error_message`, `retry_count`

**Resolution:** Add missing fields/tables to schema BEFORE migrating dependent services

### 7.3 Response Format Changes

**Risk:** Prisma returns camelCase, old API expected snake_case

**Mitigation:** 
- Option 1: Transform response at service layer (recommended for backward compatibility)
- Option 2: Update all API clients to expect camelCase (requires mobile app changes)

**Recommendation:** Use Option 1 for external APIs, Option 2 for internal APIs

```typescript
// Response transformer utility
function toSnakeCase(obj: any): any {
  if (Array.isArray(obj)) return obj.map(toSnakeCase);
  if (obj === null || typeof obj !== 'object') return obj;
  
  return Object.keys(obj).reduce((acc, key) => {
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    acc[snakeKey] = toSnakeCase(obj[key]);
    return acc;
  }, {} as any);
}
```

### 7.4 Transaction Handling

**Supabase Pattern:**
```typescript
// Implicit transaction via single query
await supabaseAdmin.from('bookings').insert({ ... });
```

**Prisma Pattern:**
```typescript
// Explicit transaction
await prisma.$transaction([
  prisma.booking.create({ ... }),
  prisma.room.update({ ... })
]);
```

**Risk Areas:**
- `createBooking`: Multiple validations before insert
- `handleMpesaCallback`: Update payment + update booking status
- `updateRoomRating`: Aggregate reviews + update room

---

## 8. Rollback Plan

### 8.1 Git Strategy
- Create feature branch: `feat/prisma-migration`
- One commit per FEAT
- Tag each stable state: `migration-feat-001`, `migration-feat-002`, etc.
- If migration fails, revert to previous tag

### 8.2 Database Backup
- Take full database backup before starting migration
- Take snapshot after each FEAT completion
- Verify backups are restorable

### 8.3 Gradual Rollout
- Deploy to staging environment first
- Run smoke tests on staging
- Monitor error rates and performance
- Deploy to production only after 24h stable on staging

---

## 9. Success Criteria

### 9.1 Functional Criteria
- [ ] All services migrated to Prisma
- [ ] All Supabase imports removed
- [ ] `@supabase/supabase-js` removed from package.json
- [ ] All existing API endpoints return expected responses
- [ ] All user flows work end-to-end
- [ ] Background jobs execute without errors

### 9.2 Code Quality Criteria
- [ ] No TypeScript compilation errors
- [ ] No grep matches for `from.*supabase` in src/
- [ ] All snake_case field references replaced with camelCase
- [ ] Integration tests pass
- [ ] No N+1 query issues

### 9.3 Performance Criteria
- [ ] API response times within 10% of baseline
- [ ] Database query count within 120% of baseline
- [ ] No connection pool exhaustion
- [ ] No memory leaks

---

## 10. Implementation Timeline

### Week 1: Foundation
- **Day 1-2:** Schema updates (add missing tables/fields), run `prisma generate`, update types
- **Day 3-5:** FEAT-001 (Core services: rooms, bookings, reviews, payments)

### Week 2: Secondary Features
- **Day 1-2:** FEAT-002 (Messages, notifications, favorites, search)
- **Day 3-4:** FEAT-003 Part 1 (Admin, super-admin)

### Week 3: Completion
- **Day 1-2:** FEAT-003 Part 2 (HostService, recommendations, subscriptions)
- **Day 3:** FEAT-004 (Scheduled jobs, cleanup)
- **Day 4-5:** Integration testing, bug fixes, documentation

---

## 11. Post-Migration Tasks

1. **Remove Deprecated Code**
   - Delete `src/config/supabase.js`
   - Remove Supabase environment variables from .env.example
   - Update README.md to remove Supabase references

2. **Update Documentation**
   - Update API documentation with new field names
   - Document Prisma query patterns for future developers
   - Update deployment guides

3. **Performance Optimization**
   - Add database indexes based on query patterns
   - Optimize N+1 queries with dataloader if needed
   - Set up query performance monitoring

4. **Delete Legacy Service**
   - Delete `src/services/supabase-auth.service.ts` (no longer needed)

---

## 12. Key Learnings from Already-Migrated Services

From analyzing `users.service.ts`, `notifications.service.ts`, and `favorites.service.ts`:

### 12.1 Successful Patterns

1. **formatProfile() helper** - Transforms Prisma response to API contract
2. **Enum usage** - `Role`, `NotificationStatus` enums work well
3. **Select field control** - Use `select` to control returned fields
4. **Transaction usage** - No transactions used yet, keep in mind for complex operations

### 12.2 Lessons Learned

1. **Field name consistency** - Always use schema field names (camelCase), not snake_case
2. **Enum string values** - Prisma enums use the enum value directly: `status: NotificationStatus.UNREAD`
3. **Relation includes** - Use `include` for nested objects, `select` within include for specific fields
4. **Error handling** - Keep existing try/catch patterns, logger.error() calls

---

## 13. Dependencies Between Features

```
FEAT-001 (Core Services)
    ↓
FEAT-002 (User Interactions) - Depends on bookings/payments for notifications
    ↓
FEAT-003 (Admin & Host) - Depends on all data models being accessible
    ↓
FEAT-004 (Background Jobs) - Depends on all services being migrated
```

**Note:** Features must be implemented in order. Each FEAT must pass verification before moving to the next.

---

## 14. Estimated Effort Summary

| FEAT | Services | Lines of Code | Queries | Complexity | Estimated Hours |
|------|----------|---------------|---------|------------|-----------------|
| FEAT-001 | 4 services | ~1,800 LOC | ~55 queries | HIGH | 8-12h |
| FEAT-002 | 4 services | ~900 LOC | ~20 queries | MEDIUM | 4-6h |
| FEAT-003 | 5 services | ~2,000 LOC | ~50 queries | MEDIUM | 8-10h |
| FEAT-004 | 1 service + cleanup | ~300 LOC | ~15 queries | LOW | 4-6h |
| **Total** | **13 services** | **~5,000 LOC** | **~140 queries** | **MIXED** | **24-34h** |

**With testing, documentation, and buffer: 35-45 hours total**

---

## 15. Conclusion

This migration is **large but achievable**. The key success factors are:

1. **Incremental approach** - Migrate in batches, verify each before proceeding
2. **Schema updates first** - Add missing tables/fields before migrating services
3. **Thorough testing** - Unit + integration + manual testing at each phase
4. **Preserve contracts** - Keep existing API response structures
5. **Risk mitigation** - Git tags, database backups, rollback plan ready

The migration plan is structured to minimize risk while delivering value incrementally. After FEAT-001, the core platform functionality will be on Prisma. After FEAT-002, all user-facing features will be migrated. FEAT-003 and FEAT-004 complete the migration and enable full Supabase removal.

---

**Next Steps:**
1. Review and approve this plan
2. Update Prisma schema with missing tables/fields
3. Run `npx prisma generate` and verify types
4. Begin FEAT-001 implementation
5. Execute verification steps after each FEAT
6. Celebrate complete Supabase removal! 🎉
