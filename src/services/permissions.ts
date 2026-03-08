import {Platform} from 'react-native';
import {
  check,
  request,
  openSettings,
  PermissionStatus,
  PERMISSIONS,
  RESULTS,
} from 'react-native-permissions';

export type AppPermission =
  | 'location'
  | 'notifications';

export type AppPermissionStatus =
  | 'unavailable'
  | 'denied'
  | 'blocked'
  | 'granted'
  | 'limited';

export interface PermissionCheckResult {
  permission: AppPermission;
  status: AppPermissionStatus;
  isFirstTime: boolean;
}

const STORAGE_KEYS = {
  LOCATION_ASKED: '@permissions/location_asked',
  NOTIFICATIONS_ASKED: '@permissions/notifications_asked',
} as const;

// NOTE: to avoid a hard dependency cycle on AsyncStorage in this small service,
// we lazy-import it when needed.
const getStorage = async () => {
  const module = await import('@react-native-async-storage/async-storage');
  return module.default;
};

const mapRNStatusToAppStatus = (status: PermissionStatus): AppPermissionStatus => {
  switch (status) {
    case RESULTS.UNAVAILABLE:
      return 'unavailable';
    case RESULTS.DENIED:
      return 'denied';
    case RESULTS.BLOCKED:
      return 'blocked';
    case RESULTS.LIMITED:
      return 'limited';
    case RESULTS.GRANTED:
    default:
      return 'granted';
  }
};

const getLocationPermissionConstant = () => {
  if (Platform.OS === 'ios') {
    return PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;
  }
  return PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
};

export const permissionsService = {
  /**
   * Check current permission status without prompting the system dialog.
   */
  async checkLocation(): Promise<PermissionCheckResult> {
    const rnStatus = await check(getLocationPermissionConstant());
    const AsyncStorage = await getStorage();
    const askedBefore = await AsyncStorage.getItem(STORAGE_KEYS.LOCATION_ASKED);

    return {
      permission: 'location',
      status: mapRNStatusToAppStatus(rnStatus),
      isFirstTime: !askedBefore,
    };
  },

  /**
   * Request system location permission. Should only be called
   * after showing an in-app explanation.
   */
  async requestLocation(): Promise<PermissionCheckResult> {
    const rnStatus = await request(getLocationPermissionConstant());
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(STORAGE_KEYS.LOCATION_ASKED, '1');

    return {
      permission: 'location',
      status: mapRNStatusToAppStatus(rnStatus),
      isFirstTime: false,
    };
  },

  /**
   * Mark notifications soft-asked and cache permission info.
   * System prompt is still handled by NotificationContext/notificationService.
   */
  async markNotificationsAsked() {
    const AsyncStorage = await getStorage();
    await AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS_ASKED, '1');
  },

  async hasAskedNotificationsBefore(): Promise<boolean> {
    const AsyncStorage = await getStorage();
    const value = await AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS_ASKED);
    return !!value;
  },

  /**
   * Open app settings so user can manually enable permissions.
   */
  async openSettings() {
    try {
      await openSettings();
    } catch (error) {
      console.warn('[permissionsService] Failed to open settings', error);
    }
  },
};


