import {useQuery} from '@tanstack/react-query';
import {api} from '../services/api';

export interface CurrentUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
}

export const useCurrentUser = () =>
  useQuery<CurrentUser, Error>({
    queryKey: ['current-user'],
    queryFn: async (): Promise<CurrentUser> => {
      try {
        // New profile endpoint: { status, message, data: { name, email, phone_number } }
        const response = await api.get('/api/profile');
        const root = (response?.data as any) || {};
        const userData = root.data || root;

        // Map new API fields into our CurrentUser shape (no roles/teams in this system)
        const currentUser: CurrentUser = {
          id: userData.id ?? 0,
          name: userData.name ?? '',
          email: userData.email ?? '',
          phone: userData.phone_number ?? userData.phone,
          avatarUrl: userData.avatarUrl ?? userData.avatar_url,
        };

        console.log('[useCurrentUser] Successfully parsed user:', currentUser);
        return currentUser;
      } catch (error: any) {
        console.error('[useCurrentUser] Error details:', {
          message: error?.message,
          response: error?.response?.data,
          status: error?.response?.status,
        });
        // Return default user instead of throwing to prevent app crash
        return {
          id: 0,
          name: '',
          email: '',
          phone: undefined,
          avatarUrl: undefined,
        };
      }
    },
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });


