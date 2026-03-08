import {useState, useCallback} from 'react';
import {Platform} from 'react-native';
import {googleAuthService, GoogleUserInfo} from '../services/googleAuth';
import {api} from '../services/api';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Toast from 'react-native-toast-message';
import {useTranslation} from 'react-i18next';

export interface GoogleAuthResult {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    avatarUrl?: string;
  };
}

/**
 * Hook for Google Authentication
 * Handles Google Sign-In and backend integration
 */
export const useGoogleAuth = () => {
  const {t} = useTranslation();
  const [loading, setLoading] = useState(false);

  /**
   * Authenticate with Google and send to backend
   * Backend will determine if user exists (login) or needs signup
   */
  const authenticateWithGoogle = useCallback(async (): Promise<GoogleAuthResult> => {
    setLoading(true);
    try {
      // Step 1: Sign in with Google
      const googleUser: GoogleUserInfo = await googleAuthService.signIn();

      console.log('[GoogleAuth] Google sign in successful:', {
        email: googleUser.email,
        name: googleUser.name,
      });

      // Step 2: Generate or retrieve device token
      let deviceToken = await AsyncStorage.getItem('device_token');
      if (!deviceToken) {
        deviceToken = `device_${Platform.OS}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        await AsyncStorage.setItem('device_token', deviceToken);
      }

      const deviceType = Platform.OS === 'ios' ? 'ios' : Platform.OS === 'android' ? 'android' : 'web';

      // Step 3: Send Google token to backend
      // Backend will check if user exists and either login or create account
      let response;
      try {
        response = await api.post('/api/auth/google-login', {
          id_token: googleUser.idToken,
          device_token: deviceToken,
          device_type: deviceType,
        });
      } catch (error: any) {
        // Backward compatibility (older backend route)
        if (error?.response?.status === 404) {
          response = await api.post('/api/auth/google', {
        id_token: googleUser.idToken,
        device_token: deviceToken,
        device_type: deviceType,
      });
        } else {
          throw error;
        }
      }

      console.log('[GoogleAuth] Backend response status:', response.status);
      const data = response.data;
      console.log('[GoogleAuth] Backend response body:', data);

      // Handle different response structures
      let responseData = data;
      if (data?.data) {
        responseData = data.data;
      }

      // Extract token
      const token = responseData?.token || responseData?.access_token;
      if (!token) {
        throw new Error('No token received from server');
      }

      // Store token
      await AsyncStorage.setItem('token', token);

      // Store user data if provided
      if (responseData?.user) {
        await AsyncStorage.setItem('user_data', JSON.stringify(responseData.user));
      } else {
        // Store basic user data from Google
        await AsyncStorage.setItem(
          'user_data',
          JSON.stringify({
            id: responseData?.userId || googleUser.id,
            name: googleUser.name,
            email: googleUser.email,
            avatarUrl: googleUser.photo,
          }),
        );
      }

      const result: GoogleAuthResult = {
        token,
        user: {
          id: responseData?.userId || parseInt(googleUser.id, 10),
          name: googleUser.name,
          email: googleUser.email,
          avatarUrl: googleUser.photo,
        },
      };

      return result;
    } catch (error: any) {
      console.error('[GoogleAuth] Authentication error:', error);

      // Handle specific error cases
      if (error.message === 'Sign in cancelled') {
        // User cancelled - don't show error
        throw error;
      } else if (error.message?.includes('network') || error.message?.includes('Network')) {
        Toast.show({
          type: 'error',
          text1: t('auth.google.networkError'),
          text2: t('auth.google.checkConnection'),
        });
        throw new Error(t('auth.google.networkError'));
      } else if (error.response?.status === 401 || error.response?.status === 403) {
        Toast.show({
          type: 'error',
          text1: t('auth.google.authFailed'),
          text2: t('auth.google.invalidToken'),
        });
        throw new Error(t('auth.google.authFailed'));
      } else if (error.response?.data?.message) {
        const errorMessage = error.response.data.message;
        Toast.show({
          type: 'error',
          text1: t('auth.google.authFailed'),
          text2: errorMessage,
        });
        throw new Error(errorMessage);
      } else {
        Toast.show({
          type: 'error',
          text1: t('auth.google.authFailed'),
          text2: error.message || t('auth.errors.unknownError'),
        });
        throw new Error(error.message || t('auth.google.authFailed'));
      }
    } finally {
      setLoading(false);
    }
  }, [t]);

  return {
    authenticateWithGoogle,
    loading,
  };
};
