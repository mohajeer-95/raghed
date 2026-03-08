/**
 * Background Message Handler
 * This file must be imported at the top level of index.js
 * React Native Firebase requires this to be registered before any other imports
 */

import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Register background message handler
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log('[BackgroundHandler] Message handled in background:', remoteMessage);

  // Process notification data in background
  try {
    if (remoteMessage.data) {
      // Store notification data for when app opens
      const notifications = await AsyncStorage.getItem('pending_notifications');
      const pending = notifications ? JSON.parse(notifications) : [];
      pending.push({
        data: remoteMessage.data,
        timestamp: new Date().toISOString(),
      });
      await AsyncStorage.setItem('pending_notifications', JSON.stringify(pending));
      console.log('[BackgroundHandler] Notification stored for later processing');
    }
  } catch (error) {
    console.error('[BackgroundHandler] Error processing background message:', error);
  }
});
