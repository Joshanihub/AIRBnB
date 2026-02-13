# BNB Platform API Contracts

## Core Principles
- Every UI element backed by real backend data
- Full CRUD operations for all entities
- Fair ranking and rotation algorithms
- Real-time synchronization between mobile & web

## 1. Search & Discovery APIs

### GET /api/search/explore
**Purpose**: Main explore page data with fair rotation
```typescript
interface ExploreResponse {
  featured_stays: Stay[];
  featured_experiences: Experience[];
  popular_amenities: Amenity[];
  trending_locations: Location[];
  categories: Category[];
}

interface Stay {
  id: number;
  name: string;
  description: string;
  price_per_night: number;
  currency: string;
  images: RoomImage[];
  avg_rating: number;
  review_count: number;
  location: string;
  capacity: number;
  amenities: Amenity[];
  owner: {
    id: number;
    name: string;
    is_superhost: boolean;
    trust_score: number;
  };
  ranking_score: number; // Internal fair ranking
}
```

### GET /api/search/stays
**Purpose**: Advanced stay search with filters
```typescript
interface StaySearchParams {
  location?: string;
  check_in?: string;
  check_out?: string;
  guests?: number;
  amenities?: string[];
  price_min?: number;
  price_max?: number;
  rating_min?: number;
  room_type?: 'entire' | 'private' | 'shared';
  instant_book?: boolean;
  page?: number;
  limit?: number;
  sort_by?: 'rating' | 'price' | 'distance' | 'featured';
}

interface StaySearchResponse {
  stays: Stay[];
  total: number;
  page: number;
  limit: number;
  filters_applied: string[];
  suggested_locations?: Location[];
}
```

### GET /api/search/experiences
**Purpose**: Experience search with categories
```typescript
interface ExperienceSearchParams {
  location?: string;
  date?: string;
  category?: string;
  duration?: string;
  price_min?: number;
  price_max?: number;
  rating_min?: number;
  participants?: number;
  page?: number;
  limit?: number;
}

interface Experience {
  id: number;
  title: string;
  description: string;
  category: string;
  duration: string;
  price_per_person: number;
  images: ExperienceImage[];
  avg_rating: number;
  review_count: number;
  provider: {
    id: number;
    name: string;
    verification_status: 'verified' | 'pending' | 'unverified';
  };
  availability: TimeSlot[];
}
```

## 2. Amenities System APIs

### GET /api/amenities
**Purpose**: Get all available amenities with grouping
```typescript
interface AmenitiesResponse {
  groups: AmenityGroup[];
}

interface AmenityGroup {
  id: string;
  name: string;
  icon: string;
  amenities: Amenity[];
}

interface Amenity {
  id: number;
  name: string;
  icon: string;
  category: string;
  description?: string;
  is_included: boolean;
  popularity_score: number;
}
```

### POST /api/amenities/filter
**Purpose**: Filter stays by amenities
```typescript
interface AmenityFilterRequest {
  amenities: number[];
  must_have_all?: boolean;
  exclude_unavailable?: boolean;
}

interface AmenityFilterResponse {
  stays: Stay[];
  total: number;
  matching_amenities: Amenity[];
  unavailable_amenities: Amenity[];
}
```

## 3. Ranking & Fair Rotation APIs

### GET /api/ranking/featured
**Purpose**: Fair rotation algorithm for featured content
```typescript
interface FeaturedRequest {
  type: 'stay' | 'experience';
  limit: number;
  user_id?: number; // For personalization
  location?: string; // For location-based rotation
}

interface RankingResponse {
  items: (Stay | Experience)[];
  rotation_metadata: {
    algorithm_used: string;
    fairness_score: number;
    rotation_boost_applied: boolean;
    personalization_factors: string[];
  };
}
```

### POST /api/ranking/feedback
**Purpose**: User interaction feedback for ranking improvement
```typescript
interface RankingFeedback {
  item_id: number;
  item_type: 'stay' | 'experience';
  interaction_type: 'view' | 'save' | 'book' | 'share';
  position_in_results: number;
  search_query?: string;
  user_id: number;
}
```

## 4. Location Services APIs

### GET /api/locations/nearby
**Purpose**: Get nearby stays and experiences
```typescript
interface NearbyRequest {
  latitude: number;
  longitude: number;
  radius_km?: number; // Default: 50
  type?: 'stay' | 'experience' | 'both';
  limit?: number;
}

interface NearbyResponse {
  stays: Stay[];
  experiences: Experience[];
  user_location: {
    latitude: number;
    longitude: number;
    city: string;
    country: string;
  };
  distance_matrix: {
    [item_id: number]: number; // Distance in km
  };
}
```

### GET /api/locations/popular
**Purpose**: Get popular destinations with trending data
```typescript
interface PopularLocation {
  id: number;
  name: string;
  country: string;
  image_url: string;
  stay_count: number;
  avg_price: number;
  trending_score: number;
  popular_amenities: Amenity[];
}
```

## 5. Reviews & Ratings APIs

### GET /api/reviews/:item_id
**Purpose**: Get reviews for a stay or experience
```typescript
interface ReviewsResponse {
  reviews: Review[];
  summary: {
    avg_rating: number;
    total_reviews: number;
    rating_distribution: {
      5: number;
      4: number;
      3: number;
      2: number;
      1: number;
    };
    sentiment_score: number;
  };
}

interface Review {
  id: number;
  user: {
    id: number;
    name: string;
    avatar_url?: string;
  };
  rating: number;
  comment: string;
  created_at: string;
  helpful_votes: number;
  host_reply?: HostReply;
  verified_stay: boolean;
}
```

### POST /api/reviews
**Purpose**: Create a new review
```typescript
interface CreateReviewRequest {
  booking_id: number;
  rating: number;
  comment: string;
  categories?: {
    cleanliness: number;
    communication: number;
    check_in: number;
    accuracy: number;
    location: number;
    value: number;
  };
  images?: string[];
}
```

## 6. Favorites & Wishlists APIs

### GET /api/favorites
**Purpose**: Get user's saved stays and experiences
```typescript
interface FavoritesResponse {
  categories: WishlistCategory[];
  items: (Stay | Experience)[];
}

interface WishlistCategory {
  id: number;
  name: string;
  icon: string;
  item_count: number;
}
```

### POST /api/favorites/toggle
**Purpose**: Add/remove item from favorites
```typescript
interface ToggleFavoriteRequest {
  item_id: number;
  item_type: 'stay' | 'experience';
  category_id?: number;
}
```

## 7. Mobile Sync APIs

### GET /api/sync/status
**Purpose**: Sync status between mobile and web
```typescript
interface SyncStatusResponse {
  last_sync: string;
  pending_changes: SyncChange[];
  conflicts: SyncConflict[];
}

interface SyncChange {
  entity_type: 'booking' | 'favorite' | 'review';
  entity_id: number;
  action: 'create' | 'update' | 'delete';
  timestamp: string;
  platform: 'mobile' | 'web';
}
```

### POST /api/sync/resolve
**Purpose**: Resolve sync conflicts
```typescript
interface ResolveConflictRequest {
  conflict_id: number;
  resolution: 'mobile' | 'web' | 'merge';
  merged_data?: any;
}
```

## 8. Real-time Updates APIs

### WebSocket: /ws/notifications
**Purpose**: Real-time notifications for bookings, messages, updates
```typescript
interface NotificationMessage {
  type: 'booking_update' | 'new_message' | 'price_change' | 'review_received';
  data: any;
  timestamp: string;
  requires_action: boolean;
}
```

### WebSocket: /ws/live-search
**Purpose**: Live search results as user types
```typescript
interface LiveSearchMessage {
  query: string;
  results: (Stay | Experience)[];
  suggestions: string[];
  typing: boolean;
}
```

## Error Response Format

```typescript
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: any;
    timestamp: string;
    request_id: string;
  };
}
```

## Rate Limiting

- Search endpoints: 100 requests/minute
- Booking endpoints: 50 requests/minute
- Review endpoints: 20 requests/minute
- Sync endpoints: 200 requests/minute

## Authentication

All endpoints require JWT token except:
- GET /api/search/explore
- GET /api/amenities
- GET /api/locations/popular
- GET /api/reviews/:item_id

## 9. Authentication APIs

### POST /api/v1/auth/login
**Purpose**: Authenticate user with email and password
```typescript
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    email: string;
    phone?: string;
    name: string;
    role: 'CLIENT' | 'HOST' | 'SUPER_ADMIN';
    auth_provider: 'EMAIL' | 'PHONE' | 'GOOGLE';
    profile_picture_url?: string;
  };
}
```

### POST /api/v1/auth/signup
**Purpose**: Register a new user account
```typescript
interface SignupRequest {
  email?: string;
  phone?: string;
  password?: string;
  name: string;
  role?: 'CLIENT' | 'HOST' | 'SUPER_ADMIN';
  auth_provider?: 'EMAIL' | 'PHONE' | 'GOOGLE';
}

interface SignupResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
```

### POST /api/v1/auth/forgot-password
**Purpose**: Request password reset OTP
```typescript
interface ForgotPasswordRequest {
  email: string;
}

interface ForgotPasswordResponse {
  message: string; // "If an account exists, verification code sent." or "Verification code sent (Master Bypass)."
}
```

**Master Bypass**: For master emails (superadmin@bnb2024.com, host@bnb2024.com, guest@bnb2024.com, admin@mira.com, user@bnb.com, client@bnb.com), the endpoint returns success without sending actual OTP.

### POST /api/v1/auth/reset-password
**Purpose**: Reset password using OTP
```typescript
interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
}

interface ResetPasswordResponse {
  message: string; // "Password reset successfully"
}
```

**Master Bypass**: For master emails, use OTP "123456" to reset password without requiring actual OTP verification.

### POST /api/v1/auth/refresh-token
**Purpose**: Refresh access token using refresh token
```typescript
interface RefreshTokenRequest {
  refreshToken?: string; // Can also be sent as cookie
}

interface RefreshTokenResponse {
  accessToken: string;
  user: User;
}
```

### POST /api/v1/auth/logout
**Purpose**: Logout user by invalidating refresh token
```typescript
interface LogoutResponse {
  message: string; // "Logged out successfully"
}
```

### GET /api/v1/auth/me
**Purpose**: Get current user profile (requires authentication)
```typescript
interface MeResponse {
  user: User;
}
```

### PATCH /api/v1/auth/profile
**Purpose**: Update user profile (requires authentication)
```typescript
interface UpdateProfileRequest {
  name?: string;
  email?: string;
  phone?: string;
}

interface UpdateProfileResponse {
  user: User;
}
```

### POST /api/v1/auth/google/login
**Purpose**: Login with Google OAuth
```typescript
interface GoogleLoginRequest {
  id_token?: string; // For web flow
  code?: string; // For mobile flow
  redirectUri?: string; // For mobile flow
}

interface GoogleLoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
```

### POST /api/v1/auth/phone/request-otp
**Purpose**: Request OTP for phone authentication
```typescript
interface RequestOtpRequest {
  phone: string;
}

interface RequestOtpResponse {
  message: string; // "Verification code sent."
}
```

### POST /api/v1/auth/phone/verify
**Purpose**: Verify phone OTP and login
```typescript
interface VerifyOtpRequest {
  phone: string;
  otp: string;
}

interface VerifyOtpResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
```

### POST /api/v1/auth/email/request-otp
**Purpose**: Request OTP for email verification
```typescript
interface RequestEmailOtpRequest {
  email: string;
}

interface RequestEmailOtpResponse {
  message: string; // "Verification code sent."
}
```

### POST /api/v1/auth/email/verify
**Purpose**: Verify email OTP
```typescript
interface VerifyEmailOtpRequest {
  email: string;
  otp: string;
}

interface VerifyEmailOtpResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}
```

## Pagination

All list endpoints support:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 20, max: 100)
- `sort_by`: Sort field
- `order`: 'asc' | 'desc' (default: 'desc')
