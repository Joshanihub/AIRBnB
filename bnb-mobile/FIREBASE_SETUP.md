# Firebase Configuration Guide

## Overview
The BNB mobile app uses Firebase Cloud Messaging (FCM) for push notifications. The Firebase messaging package is already installed and integrated.

## Setup Required

### 1. Firebase Project Setup
1. Create a Firebase project at https://console.firebase.google.com
2. Enable Cloud Messaging in your Firebase project
3. Download the configuration files:

#### For Android:
- Download `google-services.json` from Firebase Console
- Place it in the `android/app/` directory

#### For iOS:
- Download `GoogleService-Info.plist` from Firebase Console  
- Place it in the `ios/` directory

### 2. Android Configuration
Add the following to `android/build.gradle`:
```gradle
buildscript {
    dependencies {
        // Add this line
        classpath 'com.google.gms:google-services:4.3.15'
    }
}
```

Add the following to `android/app/build.gradle`:
```gradle
apply plugin: 'com.google.gms.google-services'
```

### 3. iOS Configuration
Add the following to `ios/Podfile`:
```ruby
pod 'Firebase', :modular_headers => true
pod 'FirebaseCoreInternal', :modular_headers => true
pod 'GoogleUtilities', :modular_headers => true
pod 'FirebaseCore', :modular_headers => true
```

Then run:
```bash
cd ios && pod install
```

## Current Implementation Status

✅ **Firebase Messaging Package**: `@react-native-firebase/messaging` installed
✅ **Notification Service**: Complete PushNotifications.js implementation
✅ **Notifee Integration**: `@notifee/react-native` installed for enhanced notifications
✅ **Deep Linking**: Notification press handling with deep link support
✅ **Permission Handling**: iOS and Android permission requests
✅ **Notification Categories**: Booking, Message, Payment, Promotion, System, Reminder
✅ **Settings UI**: Complete notification settings component

## Features Implemented

### Push Notifications
- FCM token registration
- Foreground message handling
- Background message handling
- Notification press handling
- Initial notification handling

### Local Notifications
- Send local notifications
- Schedule notifications
- Cancel notifications
- Reminder scheduling

### Notification Channels (Android)
- Booking notifications (High importance)
- Message notifications (Default importance)
- Payment notifications (High importance)
- Promotion notifications (Low importance)
- System notifications (Default importance)
- Reminder notifications (Default importance)

### User Settings
- Enable/disable push notifications
- Sound settings
- Vibration settings
- Category-specific toggles
- Quiet hours support

## Next Steps

1. **Set up Firebase project** and download configuration files
2. **Add configuration files** to the appropriate directories
3. **Configure Android and iOS** build files
4. **Test notifications** with Firebase Console
5. **Update server integration** to send FCM tokens to your backend

## Testing

Once Firebase is configured, you can test notifications:

1. From Firebase Console:
   - Go to Cloud Messaging
   - Create a new campaign
   - Send test notification to your device token

2. From your app:
   - Use the `sendLocalNotification` function
   - Test notification settings
   - Verify deep linking works

## Server Integration

The FCM token is available in the notification context and can be sent to your backend:

```javascript
const { fcmToken } = useNotifications();
// Send fcmToken to your server for targeted notifications
```

## Security Notes

- Never expose Firebase configuration files in public repositories
- Use environment variables for sensitive Firebase config
- Implement proper authentication on your backend for notification sending
- Validate notification payloads on both client and server
