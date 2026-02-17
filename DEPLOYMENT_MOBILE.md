# Mobile App Deployment Guide (Expo EAS)

## Prerequisites

### Install EAS CLI
```bash
npm install -g eas-cli
```

### Login to Expo
```bash
eas login
```

## Setup (10 minutes)

### 1. Configure Project
```bash
cd bnb-mobile
eas project:configure
```

### 2. Update app.json for Production
Update your `app.json` with production values:

```json
{
  "expo": {
    "name": "BNB - Book Your Stay",
    "slug": "bnb-mobile",
    "version": "1.0.0",
    "scheme": "bnb-mobile",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#252422"
    },
    "assetBundlePatterns": [
      "**/*"
    ],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.yourcompany.bnb",
      "config": {
        "googleMapsApiKey": "your-google-maps-api-key"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#252422"
      },
      "package": "com.yourcompany.bnb",
      "config": {
        "googleMaps": {
          "apiKey": "your-google-maps-api-key"
        }
      },
      "permissions": [
        "ACCESS_COARSE_LOCATION",
        "ACCESS_FINE_LOCATION",
        "ACCESS_BACKGROUND_LOCATION",
        "FOREGROUND_SERVICE",
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE"
      ]
    },
    "web": {
      "favicon": "./favicon.png"
    },
    "plugins": [
      "expo-web-browser",
      [
        "expo-camera",
        {
          "cameraPermission": "Allow BNB to access your camera for profile photos and property verification."
        }
      ],
      [
        "expo-location",
        {
          "locationPermission": "Allow BNB to access your location for finding nearby properties."
        }
      ]
    ],
    "extra": {
      "apiBaseUrl": "https://your-backend-url.up.railway.app/api/v1",
      "googleClientId": "your-google-client-id"
    }
  }
}
```

### 3. Environment Variables
Create `.env` file in `bnb-mobile`:

```bash
# API Configuration
EXPO_PUBLIC_API_URL=https://your-backend-url.up.railway.app/api/v1

# Google Services
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id

# App Configuration
EXPO_PUBLIC_APP_NAME=BNB
EXPO_PUBLIC_APP_VERSION=1.0.0

# Feature Flags
EXPO_PUBLIC_ENABLE_ANALYTICS=true
EXPO_PUBLIC_ENABLE_PUSH=true
```

## Build Process

### Development Build
```bash
# Test on device/simulator
eas build --profile development --platform all
```

### Preview Build (Internal Testing)
```bash
# APK for Android
eas build --profile preview --platform android

# IPA for iOS (requires Apple Developer account)
eas build --profile preview --platform ios
```

### Production Build
```bash
# AAB for Google Play Store
eas build --profile production --platform android

# IPA for App Store
eas build --profile production --platform ios
```

## Store Submission

### Google Play Store

#### 1. Create Developer Account
- Go to [Google Play Console](https://play.google.com/console)
- Pay one-time $25 fee
- Complete developer profile

#### 2. Prepare Store Listing
```bash
# Generate screenshots
eas build --profile preview --platform android
# Test on device and take screenshots
```

Required assets:
- App icon (512x512)
- Feature graphic (1024x500)
- Screenshots (phone: 320-3840px, tablet: 600-7680px)
- App description and privacy policy

#### 3. Submit
```bash
# Upload to Play Console
eas submit --platform android --profile production
```

### Apple App Store

#### 1. Create Developer Account
- Go to [Apple Developer](https://developer.apple.com)
- Pay $99/year fee
- Complete certificates and provisioning profiles

#### 2. App Store Connect Setup
- Create app in App Store Connect
- Configure app information
- Set up pricing and availability

#### 3. Submit
```bash
# Upload to App Store Connect
eas submit --platform ios --profile production
```

## Costs

### Development
- EAS Build: Free tier (30 builds/month)
- Testing: Free with Expo Go app

### Production
- Google Play Console: $25 (one-time)
- Apple Developer: $99/year
- EAS Build: $0-30/month depending on usage

## Security Best Practices

### 1. Secure Storage
Use Expo SecureStore for sensitive data:

```javascript
import * as SecureStore from 'expo-secure-store';

// Store tokens securely
await SecureStore.setItemAsync('authToken', token);

// Retrieve tokens
const token = await SecureStore.getItemAsync('authToken');
```

### 2. API Security
- Never store API keys in app bundle
- Use environment variables for public keys
- All sensitive operations on backend
- Validate all requests server-side

### 3. Data Protection
- Enable app transport security
- Use certificate pinning for production
- Implement proper logout and token refresh

## Testing

### Before Production
```bash
# Run tests
npm test

# Build preview
eas build --profile preview

# Test on multiple devices
eas build --profile preview --platform android
eas build --profile preview --platform ios
```

### Automated Testing
```bash
# Install Jest
npm install --save-dev jest @testing-library/react-native

# Run tests
npm test
```

## Monitoring

### Expo Analytics
```javascript
import * as Analytics from 'expo-analytics';

// Track events
Analytics.track('booking_completed', {
  property_id: '123',
  value: 150.00
});
```

### Crash Reporting
```bash
# Install Sentry
npm install @sentry/react-native

# Configure
eas build --profile production
```

## Updates and Maintenance

### OTA Updates
```bash
# Push updates without store review
eas update --branch production --message "Bug fixes"
```

### Version Management
- Semantic versioning (1.0.0, 1.0.1, 1.1.0)
- Update app.json for each release
- Test thoroughly before production

## Troubleshooting

### Common Issues
1. **Build fails**: Check environment variables
2. **Maps not working**: Verify Google Maps API key
3. **Push notifications**: Configure Firebase
4. **App rejection**: Follow store guidelines

### Debug Commands
```bash
# Check build status
eas build:list

# View build details
eas build:view [BUILD_ID]

# Cancel build
eas build:cancel [BUILD_ID]
```

## Production Checklist

### Before Launch
- [ ] All environment variables set
- [ ] API endpoints working in production
- [ ] Google Maps API key configured
- [ ] App icons and splash screens ready
- [ ] Store listing complete
- [ ] Privacy policy published
- [ ] Terms of service ready
- [ ] Testing on multiple devices
- [ ] Performance optimization complete
- [ ] Security audit passed

### Post-Launch
- [ ] Monitor crash reports
- [ ] Track user analytics
- [ ] Respond to reviews
- [ ] Plan regular updates
- [ ] Maintain API compatibility
