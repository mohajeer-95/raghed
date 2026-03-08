import {useQuery} from '@tanstack/react-query';
import {api} from '../services/api';
import Toast from 'react-native-toast-message';

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  relatedId?: number;
  relatedType?: string;
  isRead: boolean;
  createdAt: string;
  readAt?: string;
}

interface NotificationsResponse {
  items: NotificationItem[];
  totalElements: number;
  totalPages: number;
  unreadCount: number;
}

interface NotificationFilters {
  type?: string;
  isRead?: boolean;
  page?: number;
  size?: number;
}

export const useNotifications = (filters: NotificationFilters) => {
  return useQuery<NotificationsResponse, Error>({
    queryKey: ['notifications', filters],
    queryFn: async () => {
      const response = await api.get('/api/v1/notifications', {
        params: {
          type: filters.type,
          isRead: filters.isRead,
          page: filters.page ?? 0,
          size: filters.size ?? 100,
        },
      });
      if (response.data.error) {
        throw new Error(response.data.message || 'Failed to load notifications');
      }
      return {
        items: response.data.data ?? [],
        totalElements: response.data.totalElements ?? 0,
        totalPages: response.data.totalPages ?? 0,
        unreadCount: response.data.unreadCount ?? 0,
      };
    },
    onError: error => {
      Toast.show({
        type: 'error',
        text1: 'Notifications Error',
        text2: error.message,
      });
    },
  });
};


