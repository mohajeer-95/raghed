import {useQuery} from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {api} from '../services/api';

export interface PreferencesResponse {
  notificationsEnabled?: boolean;
  darkMode?: boolean;
  language?: string;
  autoLogin?: boolean;
  defaultMonth?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const DEFAULT_PREFERENCES: PreferencesResponse = {
  notificationsEnabled: true,
  darkMode: false,
  language: 'en',
  autoLogin: true,
  defaultMonth: 'CURRENT',
};

export const usePreferences = () =>
  useQuery<PreferencesResponse>({
    queryKey: ['preferences'],
    queryFn: async () => {
      // Mock response - remove this when API is ready
      await new Promise(resolve => setTimeout(resolve, 300));
      return DEFAULT_PREFERENCES;
      
      // Original API call - commented out for now
      // try {
      //   const response = await api.get('/api/v1/settings/preferences');
      //   if (response?.data?.error) {
      //     throw new Error(response?.data?.message || 'Failed to load preferences');
      //   }
      //   return response.data.data as PreferencesResponse;
      // } catch (error: any) {
      //   const status = error?.response?.status;
      //   const statusCode = error?.response?.data?.statusCode;
      //   // Backend returns 404 / MOTIVE-CREW-0006 when preferences row does not exist yet
      //   if (status === 404 || statusCode === 'MOTIVE-CREW-0006') {
      //     return DEFAULT_PREFERENCES;
      //   }
      //   throw error;
      // }
    },
    staleTime: 5 * 60 * 1000,
    onError: error => {
      Toast.show({
        type: 'error',
        text1: 'Preferences error',
        text2: error instanceof Error ? error.message : 'Failed to load preferences',
      });
    },
  });

