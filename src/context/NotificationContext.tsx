import React, {createContext, useContext, useEffect, useCallback, useRef} from 'react';
import {AppState, AppStateStatus, Platform} from 'react-native';
import messaging from '@react-native-firebase/messaging';
import {notificationService, NotificationData} from '../services/notificationService';
import {useAuth} from './AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface NotificationContextType {
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
  fcmToken: string | null;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Navigation ref will be set from App.tsx
let navigationRef: any = null;

export const setNotificationNavigationRef = (ref: any) => {
  navigationRef = ref;
};

/**
 * Handle notification tap and navigate to appropriate screen
 */
export const handleNotificationNavigation = (data: NotificationData) => {
  console.log('[NotificationContext] Handling notification navigation:', data);
  
  if (!navigationRef) {
    console.warn('[NotificationContext] Navigation ref not available');
    return;
  } 

  try {
    // Handle different notification types
    switch (data.type) {
      case 'order':
        if (data.orderId) {
          navigationRef.navigate('TrackOrder' as never, {
            orderId: data.orderId,
          } as never);
        }
        break;
      case 'promotion':
        navigationRef.navigate('AllProducts' as never);
        break;
      case 'announcement':
        navigationRef.navigate('Notifications' as never);
        break;
      default:
        // Navigate to custom screen if specified
        if (data.screen) {
          const screenName = data.screen;
          const params = data.params || {};
          navigationRef.navigate(screenName as never, params as never);
        } else {
          // Default to notifications screen
          navigationRef.navigate('Notifications' as never);
        }
    }
  } catch (error) {
    console.error('[NotificationContext] Navigation error:', error);
  }
};

export const NotificationProvider: React.FC<{children: React.ReactNode}> = ({ 
  children,
}) => {
  const [hasPermission, setHasPermission] = React.useState(false);
  const [fcmToken, setFcmToken] = React.useState<string | null>(null);
  const {isAuthenticated} = useAuth();
  const appState = useRef(AppState.currentState);

  // Set up notification tap handler for deep linking
  useEffect(() => {
    console.log('[NotificationContext] Setting notification tap handler');
    notificationService.setNotificationTapHandler(handleNotificationNavigation);
  }, []);

  // Initialize notification service
  useEffect(() => {
    console.log('[NotificationContext] Initializing notifications');
    let mounted = true;

    const initializeNotifications = async () => {
      try {
        // Only initialize if user is authenticated
        if (!isAuthenticated) {
          console.log('[NotificationContext] Skip init: user not authenticated');
          return;
        }

        // Check permission
        const permission = await notificationService.checkPermission();
        console.log('[NotificationContext] Permission check:', permission);
        if (mounted) {
          setHasPermission(permission);
        }

        if (permission) {
          // Initialize service
          await notificationService.initialize();

          // Get stored token
          const token = await notificationService.getStoredToken();
          console.log('[NotificationContext] FCM Token (stored):', token);
          if (mounted) {
            setFcmToken(token);
          }
        } else if (Platform.OS === 'android') {
          // On Android we can still fetch/log the token even if POST_NOTIFICATIONS isn't granted yet
          const token = await notificationService.registerToken();
          console.log('[NotificationContext] FCM Token (android no-permission):', token);
          if (mounted) {
            setFcmToken(token);
          }
        }
      } catch (error) {
        console.error('[NotificationContext] Initialization error:', error);
      }
    };

    initializeNotifications();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated]);

  // Handle app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // App came to foreground - check for pending notifications
        checkPendingNotifications();
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Check for pending notifications when app comes to foreground
  const checkPendingNotifications = useCallback(async () => {
    try {
      const notifications = await AsyncStorage.getItem('pending_notifications');
      if (notifications) {
        const pending = JSON.parse(notifications);
        if (pending.length > 0) {
          // Process the most recent notification
          const latest = pending[pending.length - 1];
          if (latest?.data) {
            // Delay to ensure navigation is ready
            setTimeout(() => {
              handleNotificationNavigation(latest.data);
            }, 1000);
          }
          // Clear pending notifications
          await AsyncStorage.removeItem('pending_notifications');
        }
      }
    } catch (error) {
      console.error('[NotificationContext] Error checking pending notifications:', error);
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const authStatus = await notificationService.requestPermission();
      // AuthorizationStatus: 0=NOT_DETERMINED, 1=AUTHORIZED, 2=PROVISIONAL, -1=DENIED
      const AUTHORIZED = 1;
      const PROVISIONAL = 2;
      const granted = authStatus === AUTHORIZED || authStatus === PROVISIONAL;
      
      setHasPermission(granted);
      if (granted) {
        await notificationService.initialize();
        const token = await notificationService.getStoredToken();
        console.log('[NotificationContext] FCM Token (after permission):', token);
        setFcmToken(token);
      }
      
      return granted;
    } catch (error) {
      console.error('[NotificationContext] Permission request error:', error);
      return false;
    }
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        hasPermission,
        requestPermission,
        fcmToken,
      }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};
