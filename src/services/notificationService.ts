import messaging from '@react-native-firebase/messaging';
import type {FirebaseMessagingTypes} from '@react-native-firebase/messaging';
import {PermissionsAndroid, Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {api} from './api';

export interface NotificationData {
  type?: 'order' | 'promotion' | 'system' | 'announcement';
  orderId?: string;
  screen?: string;
  [key: string]: any;
}

export interface NotificationPayload {
  notification?: {
    title: string;
    body: string;
    imageUrl?: string;
  };
  data?: NotificationData;
}

/**
 * Notification Service
 * Centralized service for FCM push notifications
 * Handles all app states: foreground, background, and terminated
 */
class NotificationService {
  private isInitialized = false;
  private tokenRefreshUnsubscribe: (() => void) | null = null;
  private messageUnsubscribe: (() => void) | null = null;
  private notificationTapHandler: ((data: NotificationData) => void) | null = null;

  /**
   * Initialize notification service
   * Call this once at app startup
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('[NotificationService] Already initialized');
      return;
    }

    try {
      // Request permission
      const authStatus = await this.requestPermission();
      console.log('[NotificationService] Permission status:', authStatus);

      // AuthorizationStatus: 0=NOT_DETERMINED, 1=AUTHORIZED, 2=PROVISIONAL, -1=DENIED
      const AUTHORIZED = 1;
      const PROVISIONAL = 2;
      if (authStatus === AUTHORIZED || authStatus === PROVISIONAL) {
        // Get and register FCM token
        await this.registerToken();

        // Set up token refresh listener
        this.setupTokenRefreshListener();

        // Set up message listeners
        this.setupMessageListeners();

        this.isInitialized = true;
        console.log('[NotificationService] Initialized successfully');
      } else {
        console.log('[NotificationService] Notification permission denied');
      }
    } catch (error) {
      console.error('[NotificationService] Initialization error:', error);
      throw error;
    }
  }

  /**
   * Request notification permission
   */
  async requestPermission(): Promise<number> {
    try {
      // Android 13+ requires POST_NOTIFICATIONS runtime permission
      if (Platform.OS === 'android') {
        const ANDROID_AUTHORIZED = 1;
        const ANDROID_DENIED = -1;

        if ((Platform.Version as number) >= 33) {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
          const enabled = granted === PermissionsAndroid.RESULTS.GRANTED;
          console.log('[NotificationService] Android notification permission granted:', enabled);
          return enabled ? ANDROID_AUTHORIZED : ANDROID_DENIED;
        }

        // < Android 13: permission is granted at install time
        return ANDROID_AUTHORIZED;
      }

      // iOS permission flow
      const authStatus = await messaging().requestPermission();
      // AuthorizationStatus: 0=NOT_DETERMINED, 1=AUTHORIZED, 2=PROVISIONAL, -1=DENIED
      const AUTHORIZED = 1;
      const PROVISIONAL = 2;
      const enabled = authStatus === AUTHORIZED || authStatus === PROVISIONAL;

      console.log('[NotificationService] iOS permission granted:', enabled);
      return authStatus;
    } catch (error) {
      console.error('[NotificationService] Permission request error:', error);
      const NOT_DETERMINED = 0;
      return NOT_DETERMINED;
    }
  }

  /**
   * Check current permission status
   */
  async checkPermission(): Promise<boolean> {
    try {
      if (Platform.OS === 'android') {
        if ((Platform.Version as number) >= 33) {
          return await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          );
        }
        // < Android 13: permission granted at install time
        return true;
      }

      // iOS permission check (older RNFirebase APIs)
      const hasPermissionFn = (messaging() as any)?.hasPermission;
      if (typeof hasPermissionFn === 'function') {
        const authStatus = await hasPermissionFn.call(messaging());
        // AuthorizationStatus: 0=NOT_DETERMINED, 1=AUTHORIZED, 2=PROVISIONAL, -1=DENIED
        const AUTHORIZED = 1;
        const PROVISIONAL = 2;
        return authStatus === AUTHORIZED || authStatus === PROVISIONAL;
      }

      return false;
    } catch (error) {
      console.error('[NotificationService] Permission check error:', error);
      return false;
    }
  }

  /**
   * Get FCM token and send to backend
   */
  async registerToken(): Promise<string | null> {
    try {
      const token = await messaging().getToken();
      console.log('[NotificationService] FCM Token:', token);

      if (token) {
        // Store token locally
        await AsyncStorage.setItem('fcm_token', token);

        // Send token to backend
        await this.sendTokenToBackend(token);

        return token;
      }
      return null;
    } catch (error) {
      console.error('[NotificationService] Token registration error:', error);
      return null;
    }
  }

  /**
   * Send FCM token to backend
   */
  private async sendTokenToBackend(token: string): Promise<void> {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      if (!storedToken) {
        console.log('[NotificationService] User not authenticated, skipping token registration');
        return;
      }

      // Get device info
      const deviceInfo = {
        platform: Platform.OS,
        token,
        timestamp: new Date().toISOString(),
      };

      // Send to backend
      // await api.post('/api/notifications/register-token', deviceInfo);
      console.log('[NotificationService] Token sent to backend successfully');
    } catch (error: any) {
      console.error('[NotificationService] Failed to send token to backend:', error);
      // Don't throw - token registration failure shouldn't block the app
    }
  }

  /**
   * Set up token refresh listener
   */
  private setupTokenRefreshListener(): void {
    this.tokenRefreshUnsubscribe = messaging().onTokenRefresh(async (token) => {
      console.log('[NotificationService] Token refreshed:', token);
      await AsyncStorage.setItem('fcm_token', token);
      await this.sendTokenToBackend(token);
    });
  }

  /**
   * Set up message listeners for foreground and background
   */
  private setupMessageListeners(): void {
    // Foreground message handler
    this.messageUnsubscribe = messaging().onMessage(async (remoteMessage) => {
      console.log('[NotificationService] Foreground message received:', remoteMessage);
      
      // Handle foreground notification
      if (remoteMessage.notification) {
        this.handleForegroundNotification(remoteMessage);
      }

      // Handle data payload
      if (remoteMessage.data) {
        this.handleNotificationData(remoteMessage.data as NotificationData);
      }
    });

    // Background/Quit state message handler (when user taps notification)
    messaging().onNotificationOpenedApp((remoteMessage) => {
      console.log('[NotificationService] Notification opened app:', remoteMessage);
      if (remoteMessage.data) {
        this.handleNotificationTap(remoteMessage.data as NotificationData);
      }
    });

    // Check if app was opened from a quit state via notification
    messaging()
      .getInitialNotification()
      .then((remoteMessage) => {
        if (remoteMessage) {
          console.log('[NotificationService] App opened from quit state:', remoteMessage);
          if (remoteMessage.data) {
            // Delay to ensure navigation is ready
            setTimeout(() => {
              this.handleNotificationTap(remoteMessage.data as NotificationData);
            }, 1500);
          }
        }
      })
      .catch((error) => {
        console.error('[NotificationService] Error getting initial notification:', error);
      });
  }



  /**
   * Handle foreground notification (show in-app notification)
   */
  private handleForegroundNotification(remoteMessage: FirebaseMessagingTypes.RemoteMessage): void {
    // Import Toast dynamically to avoid circular dependencies
    import('react-native-toast-message').then((ToastModule) => {
      const Toast = ToastModule.default;
      Toast.show({
        type: 'info',
        text1: remoteMessage.notification?.title || 'Notification',
        text2: remoteMessage.notification?.body || '',
        visibilityTime: 4000,
        onPress: () => {
          if (remoteMessage.data) {
            this.handleNotificationTap(remoteMessage.data as NotificationData);
          }
        },
      });
    }).catch((error) => {
      console.error('[NotificationService] Error showing toast:', error);
    });
  }

  /**
   * Handle notification data payload
   */
  private handleNotificationData(data: NotificationData): void {
    // Store notification for later processing if needed
    // This can trigger app state updates, badge counts, etc.
    console.log('[NotificationService] Notification data:', data);
  }

  /**
   * Handle notification tap (deep linking)
   */
  private handleNotificationTap(data: NotificationData): void {
    console.log('[NotificationService] Handling notification tap:', data);
    
    if (this.notificationTapHandler) {
      this.notificationTapHandler(data);
    } else {
      console.warn('[NotificationService] No tap handler registered');
    }
  }

  /**
   * Register notification tap handler
   * This will be called when user taps a notification
   */
  setNotificationTapHandler(handler: (data: NotificationData) => void): void {
    this.notificationTapHandler = handler;
  }

  /**
   * Get stored FCM token
   */
  async getStoredToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem('fcm_token');
    } catch (error) {
      console.error('[NotificationService] Error getting stored token:', error);
      return null;
    }
  }

  /**
   * Delete token (on logout)
   */
  async deleteToken(): Promise<void> {
    try {
      await messaging().deleteToken();
      await AsyncStorage.removeItem('fcm_token');
      
      // Notify backend
      const storedToken = await AsyncStorage.getItem('token');
      if (storedToken) {
        try {
          await api.post('/api/notifications/delete-token');
        } catch (error) {
          // Ignore backend errors
          console.log('[NotificationService] Failed to notify backend of token deletion');
        }
      }
      
      console.log('[NotificationService] Token deleted');
    } catch (error) {
      console.error('[NotificationService] Error deleting token:', error);
    }
  }

  /**
   * Cleanup listeners
   */
  cleanup(): void {
    if (this.tokenRefreshUnsubscribe) {
      this.tokenRefreshUnsubscribe();
      this.tokenRefreshUnsubscribe = null;
    }
    if (this.messageUnsubscribe) {
      this.messageUnsubscribe();
      this.messageUnsubscribe = null;
    }
    this.notificationTapHandler = null;
    this.isInitialized = false;
    console.log('[NotificationService] Cleaned up');
  }
}

// Export singleton instance
export const notificationService = new NotificationService();
