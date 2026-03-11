# Mobile Authentication Redirect Guide

## Overview

This guide explains the authentication redirect pattern implemented for the React Native mobile app to ensure users are properly redirected back to their intended destination after logging in.

## Problem Solved

Previously, when users tried to book a stay, experience, or service without being authenticated in the mobile app, they would be redirected to the login screen, but after successful login, they would not be redirected back to the original booking page. This created a poor user experience where users had to navigate back manually to continue their booking.

## Solution Implementation

### 1. Mobile Auth Redirect Utility

Created `src/utils/authRedirect.js` with comprehensive authentication management:

```javascript
// Key functions:
- saveAuthRedirect() - Save current navigation state
- getAuthRedirect() - Retrieve stored redirect information
- clearAuthRedirect() - Clear stored redirect data
- requireAuth() - Check auth and redirect if needed
- handleAuthSuccess() - Handle post-login redirect
- useAuthRedirect() - Hook for easy component usage
```

### 2. AsyncStorage Integration

The mobile app uses AsyncStorage for persisting redirect state:

```javascript
const STORAGE_KEYS = {
  REDIRECT_PATH: 'auth_redirect_path',
  REDIRECT_PARAMS: 'auth_redirect_params',
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'user',
};
```

### 3. Updated Screens

#### LoginScreen (`src/screens/LoginScreen.js`)
- Added `handleAuthSuccess` import
- Updated login success useEffect to redirect to intended destination
- Replaced direct navigation with smart redirect handling

```javascript
useEffect(() => {
  if (currentToken && !authLoading && navigation) {
    // Handle redirect to intended destination after login
    handleAuthSuccess(navigation);
  }
}, [currentToken, authLoading, navigation]);
```

#### RoomDetailsScreen (`src/screens/RoomDetailsScreen.js`)
- Added `requireAuth` import
- Updated booking button to check authentication before navigation
- Preserves booking parameters (dates, guests, room details)

```javascript
onPress={async () => {
  if (checkIn && checkOut) {
    // Check authentication before proceeding
    const canProceed = await requireAuth(navigation, 'Checkout', { 
      roomId: room.id,
      roomName: room.name,
      roomImage: room.images?.[0],
      checkIn,
      checkOut,
      guests,
      nights
    });
    
    if (canProceed) {
      navigation?.navigate('Checkout', bookingParams);
    }
  }
}}
```

#### ExperienceDetailsScreen (`src/screens/ExperienceDetailsScreen.js`)
- Added authentication check before booking flow
- Preserves experience ID and booking context

```javascript
const handleBookExperience = async () => {
  if (!experience) return;
  
  // Check authentication before proceeding
  const canProceed = await requireAuth(navigation, 'ExperienceBooking', { id: experience.id });
  
  if (canProceed) {
    // Show booking confirmation and navigate
  }
};
```

#### CheckoutScreen (`src/screens/CheckoutScreen.js`)
- Added authentication check on component mount
- Preserves all checkout parameters from route
- Shows loading state while checking authentication

```javascript
useEffect(() => {
  const checkAuth = async () => {
    const canProceed = await requireAuth(navigation, 'Checkout', route?.params || {});
    if (!canProceed) {
      // User was redirected to login, component will unmount
      return;
    }
    setLoading(false);
  };
  
  checkAuth();
}, [navigation, route?.params]);
```

## Usage Guidelines

### When to Use Authentication Redirects

Use authentication redirects when:
1. User tries to book a room/experience/service without being logged in
2. User tries to access protected screens (checkout, payment, profile)
3. User tries to perform actions that require authentication (favorites, reviews, messages)

### How to Implement

#### Option 1: Use the requireAuth function (Recommended)
```javascript
import { requireAuth } from '../utils/authRedirect';

// In your component
const handleProtectedAction = async () => {
  const canProceed = await requireAuth(navigation, 'TargetScreen', { params });
  
  if (canProceed) {
    // User is authenticated, proceed with action
    navigation.navigate('TargetScreen', { params });
  }
  // If not authenticated, user is automatically redirected to login
};
```

#### Option 2: Use the useAuthRedirect hook
```javascript
import { useAuthRedirect } from '../utils/authRedirect';

const { requireAuth, isAuthenticated } = useAuthRedirect(navigation);

// Check authentication
const canProceed = await requireAuth('TargetScreen', params);

// Or check authentication status
const isLoggedIn = await isAuthenticated();
```

#### Option 3: Manual implementation (for special cases)
```javascript
import { saveAuthRedirect } from '../utils/authRedirect';

// Save current location before redirecting
await saveAuthRedirect(navigation, 'TargetScreen', params);
navigation.navigate('Auth', { screen: 'Login' });
```

## Navigation Structure Handling

The utility handles React Navigation's nested structure:

### Tab Navigation
```javascript
// Redirects to correct tab stack
if (path.includes('Stack')) {
  const [stackName, ...routeParts] = path.split('/');
  const routeName = routeParts[0] || 'MainApp';
  
  navigation.getParent('TabNavigator')?.navigate(stackName);
  setTimeout(() => {
    navigation.navigate(routeName, params);
  }, 100);
}
```

### Stack Navigation
```javascript
// Direct navigation within stack
navigation.navigate(path, params);
```

### Modal Navigation
```javascript
// Handle modal presentations
navigation.navigate('Auth', { screen: 'Login' });
```

## Testing the Flow

### 1. Room Booking Flow
1. Navigate to RoomDetailsScreen without being logged in
2. Select dates and tap "Continue/Book"
3. Should redirect to LoginScreen
4. After successful login, should return to CheckoutScreen with all parameters

### 2. Experience Booking Flow
1. Navigate to ExperienceDetailsScreen without being logged in
2. Tap "Book Now"
3. Should redirect to LoginScreen
4. After login, should return to ExperienceBookingScreen

### 3. Checkout Access Flow
1. Try to directly access CheckoutScreen without being logged in
2. Should redirect to LoginScreen
3. After login, should return to CheckoutScreen

## Error Handling

### Common Issues

1. **Navigation State Lost**: Ensure all parameters are properly saved before redirect
2. **AsyncStorage Errors**: The utility includes error handling for storage operations
3. **Navigation Timing**: Added delays for complex navigation transitions
4. **Component Unmounting**: Proper cleanup when user is redirected

### Debug Steps

1. Check AsyncStorage for stored redirect data
2. Verify navigation structure matches expected format
3. Test with different authentication states
4. Validate parameter preservation across redirects

## Cross-Platform Considerations

### iOS
- Uses AsyncStorage for persistence
- Handles navigation transitions smoothly
- Maintains proper focus management

### Android
- AsyncStorage works reliably
- Navigation transitions are optimized
- Hardware back button behavior preserved

### Web (Expo)
- Same utility works for web builds
- Browser localStorage used as fallback
- URL-based navigation supported

## Security Considerations

1. **Data Persistence**: Redirect data is stored locally and cleared after use
2. **Parameter Validation**: All parameters are validated before use
3. **Navigation Guards**: Protected routes check authentication on mount
4. **Cleanup**: Redirect data is automatically cleared after successful login

## Performance Optimization

1. **Async Operations**: All storage operations are asynchronous
2. **Minimal Storage**: Only essential navigation data is stored
3. **Quick Cleanup**: Redirect data is cleared immediately after use
4. **Efficient Navigation**: Uses React Navigation's optimized methods

## Future Enhancements

1. **Deep Linking**: Support for deep links with auth redirects
2. **Biometric Auth**: Integration with biometric authentication flows
3. **Session Recovery**: Restore complex multi-step booking flows
4. **Analytics**: Track authentication redirect events
5. **A/B Testing**: Test different redirect strategies

## Files Modified

- `src/utils/authRedirect.js` (new)
- `src/screens/LoginScreen.js`
- `src/screens/RoomDetailsScreen.js`
- `src/screens/ExperienceDetailsScreen.js`
- `src/screens/CheckoutScreen.js`
- `docs/MOBILE_AUTHENTICATION_REDIRECT_GUIDE.md` (new)

## Conclusion

This implementation ensures a seamless user experience in the mobile app where users are always returned to their intended destination after authentication, reducing friction and improving conversion rates for bookings and other protected actions. The solution is robust, cross-platform compatible, and follows React Navigation best practices.
