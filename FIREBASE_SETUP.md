# Firebase Cloud Messaging (FCM) Setup Guide

This guide explains how to set up Firebase Cloud Messaging for push notifications in the Rageed React Native app.

## Prerequisites

1. Firebase project created at [Firebase Console](https://console.firebase.google.com/)
2. React Native Firebase packages installed (already added to package.json)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. iOS Setup

1. **Download GoogleService-Info.plist**
   - Go to Firebase Console → Project Settings → iOS apps
   - Download `GoogleService-Info.plist`
   - Add it to `ios/rageed/GoogleService-Info.plist`

2. **Install Pods**
   ```bash
   cd ios
   pod install
   cd ..
   ```

3. **Enable Push Notifications Capability**
   - Open `ios/rageed.xcworkspace` in Xcode
   - Select the project → Signing & Capabilities
   - Add "Push Notifications" capability
   - Add "Background Modes" capability
   - Enable "Remote notifications" in Background Modes

4. **Update Info.plist**
   - Ensure `UIBackgroundModes` includes `remote-notification`

### 3. Android Setup

1. **Download google-services.json**
   - Go to Firebase Console → Project Settings → Android apps
   - Download `google-services.json`
   - Add it to `android/app/google-services.json`

2. **Update android/app/build.gradle**
   ```gradle
   dependencies {
       // ... existing dependencies
       implementation platform('com.google.firebase:firebase-bom:32.7.0')
       implementation 'com.google.firebase:firebase-messaging'
   }
   ```

3. **Update android/build.gradle**
   ```gradle
   buildscript {
       dependencies {
           // ... existing dependencies
           classpath 'com.google.gms:google-services:4.4.0'
       }
   }
   ```

4. **Update android/app/build.gradle**
   ```gradle
   apply plugin: 'com.google.gms.google-services'
   ```

5. **Update AndroidManifest.xml**
   - Ensure proper permissions and service declarations

## Configuration

### Google Sign-In Configuration

For Google Sign-In to work properly, you need to configure the Web Client ID:

1. Go to Firebase Console → Authentication → Sign-in method → Google
2. Copy the Web client ID
3. Update `src/services/googleAuth.ts` or add to environment config:

```typescript
await googleAuthService.configure('YOUR_WEB_CLIENT_ID');
```

Or set it in App.tsx:

```typescript
await googleAuthService.configure(process.env.GOOGLE_WEB_CLIENT_ID);
```

## Testing

### Test Notifications

1. Use Firebase Console → Cloud Messaging → Send test message
2. Or use FCM REST API to send test notifications

### Test Notification Payload Format

```json
{
  "notification": {
    "title": "Order Update",
    "body": "Your order #12345 has been shipped"
  },
  "data": {
    "type": "order",
    "orderId": "12345",
    "screen": "TrackOrder"
  }
}
```

## Notification Types Supported

- **order**: Order status updates
  - Data: `{ type: "order", orderId: "12345" }`
  - Navigates to: TrackOrder screen

- **promotion**: Promotions and offers
  - Data: `{ type: "promotion" }`
  - Navigates to: AllProducts screen

- **announcement**: System announcements
  - Data: `{ type: "announcement" }`
  - Navigates to: Notifications screen

- **system**: General system notifications
  - Data: `{ type: "system", screen: "ScreenName", params: {...} }`
  - Navigates to: Custom screen or Notifications

## Backend Integration

The app sends FCM tokens to these endpoints:

- **Register Token**: `POST /api/notifications/register-token`
  - Body: `{ platform: "ios" | "android", token: "fcm_token", timestamp: "ISO string" }`

- **Delete Token**: `POST /api/notifications/delete-token`
  - Called on logout

## Troubleshooting

### iOS Issues

- **No notifications received**: Check Push Notifications capability is enabled
- **Background not working**: Ensure Background Modes includes "Remote notifications"
- **Token not generated**: Check GoogleService-Info.plist is in correct location

### Android Issues

- **Build errors**: Ensure google-services plugin is applied
- **No notifications**: Check google-services.json is in android/app/
- **Background not working**: Check AndroidManifest.xml has proper service declarations

### Common Issues

- **Token not sent to backend**: Check user is authenticated
- **Deep linking not working**: Ensure navigation ref is set in App.tsx
- **Notifications not showing**: Check permission status

## Security Notes

- FCM tokens are stored securely in AsyncStorage
- Tokens are automatically refreshed
- Tokens are deleted on logout
- Backend should validate tokens before sending notifications
