# Authentication Redirect Pattern Guide

## Overview

This guide explains the authentication redirect pattern implemented across the Mira platform to ensure users are properly redirected back to their intended destination after logging in.

## Problem Solved

Previously, when users tried to book a stay, experience, or service without being authenticated, they would be redirected to the login page, but after successful login, they would not be redirected back to the original booking page. This created a poor user experience where users had to navigate back manually to continue their booking.

## Solution Implementation

### 1. Centralized Auth Redirect Utility

Created `src/lib/auth-redirect.ts` with reusable functions:

```typescript
// Basic redirect to login with return URL
redirectToLogin(router, returnUrl?, fallbackUrl?)

// Check authentication and redirect if needed
requireAuth(user, router, returnUrl?, fallbackUrl?)

// Hook for easy usage in components
useAuthRedirect()
```

### 2. Updated Login Page

The login page (`src/app/login/page.tsx`) already supported the `redirect` query parameter:

```typescript
const redirectPath = searchParams?.get('redirect') || '/rooms';
// ... after successful login
router.push(redirectPath);
```

### 3. Updated Booking Pages

All booking-related pages now properly handle authentication redirects:

#### Service Detail Page (`src/app/services/[id]/page.tsx`)
```typescript
const { redirectToLogin } = useAuthRedirect();

const handleBooking = () => {
  if (!user) {
    redirectToLogin(); // Automatically captures current URL
    return;
  }
  // ... proceed with booking
};
```

#### Room Detail Page (`src/app/rooms/[id]/page.tsx`)
```typescript
const handleBookingStart = () => {
  if (!user) {
    const checkoutPath = `/checkout/${room?.id}?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`;
    router.push(`/login?redirect=${encodeURIComponent(checkoutPath)}`);
    return;
  }
  // ... proceed with booking
};
```

#### Experience Detail Page (`src/app/experiences/[id]/page.tsx`)
```typescript
const handleBookingStart = () => {
  if (!user) {
    router.push(`/login?redirect=/experiences/${id}`);
    return;
  }
  // ... proceed with booking
};
```

#### Checkout Pages (`src/app/checkout/[id]/page.tsx`, `src/app/checkout/payment/[id]/page.tsx`)
```typescript
if (!token || !room) {
  const currentPath = window.location.pathname + window.location.search;
  return router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
}
```

#### FavoriteButton Component (`src/components/FavoriteButton.tsx`)
```typescript
if (!user) {
  const currentPath = window.location.pathname + window.location.search;
  router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
  return;
}
```

## Usage Guidelines

### When to Use Authentication Redirects

Use authentication redirects when:
1. User tries to book a service/stay/experience without being logged in
2. User tries to access protected pages (checkout, payment, profile)
3. User tries to perform actions that require authentication (favorites, reviews, messages)

### How to Implement

#### Option 1: Use the centralized utility (Recommended)
```typescript
import { useAuthRedirect } from '@/lib/auth-redirect';

const { redirectToLogin, requireAuth } = useAuthRedirect();

// Simple redirect
if (!user) {
  redirectToLogin();
  return;
}

// With specific return URL
if (!user) {
  redirectToLogin('/custom-return-path');
  return;
}

// Check and redirect in one line
if (!requireAuth(user)) return; // Returns false and redirects if not authenticated
```

#### Option 2: Manual implementation (for special cases)
```typescript
if (!user) {
  const currentPath = window.location.pathname + window.location.search;
  router.push(`/login?redirect=${encodeURIComponent(currentPath)}`);
  return;
}
```

## URL Encoding

Always use `encodeURIComponent()` when passing URLs as query parameters to handle special characters and query strings properly.

## Testing the Flow

1. **Service Booking Flow**:
   - Go to `/services/1`
   - Click "Book Now" without being logged in
   - Should redirect to `/login?redirect=%2Fservices%2F1`
   - After login, should return to `/services/1`

2. **Room Booking Flow**:
   - Go to `/rooms/1`
   - Select dates and click "Reserve"
   - Should redirect to `/login?redirect=%2Fcheckout%2F1%3FcheckIn%3D...`
   - After login, should return to checkout page

3. **Experience Booking Flow**:
   - Go to `/experiences/1`
   - Click booking button without being logged in
   - Should redirect to `/login?redirect=%2Fexperiences%2F1`
   - After login, should return to `/experiences/1`

4. **Favorite Button Flow**:
   - Go to any listing without being logged in
   - Click the heart/favorite button
   - Should redirect to login with proper return URL
   - After login, should return to the original listing

## Mobile App Considerations

The same redirect pattern should be implemented in the mobile app using React Navigation's params and deep linking:

```typescript
// React Navigation equivalent
navigation.navigate('Login', { 
  redirect: currentRoute.name 
});
```

## Future Enhancements

1. **Session Persistence**: Store intended booking data (dates, guests, etc.) in sessionStorage to restore after login
2. **Smart Redirects**: Detect if user was in the middle of booking and restore booking state
3. **Analytics**: Track authentication redirect events to optimize user flow
4. **A/B Testing**: Test different redirect strategies to minimize drop-off

## Troubleshooting

### Common Issues

1. **Redirect Loop**: Ensure the login page doesn't redirect authenticated users back to login
2. **Lost Query Parameters**: Always include the full URL (path + search) when redirecting
3. **Encoding Issues**: Use `encodeURIComponent()` for all URL parameters
4. **Mobile vs Web**: Ensure consistent behavior across platforms

### Debug Steps

1. Check browser's Network tab for redirect URLs
2. Verify `redirect` query parameter is present and correctly encoded
3. Test with special characters in URLs
4. Verify login success handler reads the redirect parameter correctly

## Files Modified

- `src/lib/auth-redirect.ts` (new)
- `src/app/services/[id]/page.tsx`
- `src/app/checkout/[id]/page.tsx`
- `src/app/checkout/payment/[id]/page.tsx`
- `src/components/FavoriteButton.tsx`
- `docs/AUTHENTICATION_REDIRECT_GUIDE.md` (new)

## Conclusion

This implementation ensures a seamless user experience where users are always returned to their intended destination after authentication, reducing friction and improving conversion rates for bookings and other protected actions.
