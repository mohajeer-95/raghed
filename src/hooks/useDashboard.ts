import {useQuery, UseQueryResult} from '@tanstack/react-query';
import {api} from '../services/api';

export interface DashboardSummary {
  month: string;
  totalCollected: number;
  totalSpent: number;
  balance: number;
  eventsCount: number;
  membersPaid: number;
  totalMembers: number;
  progressPercentage: number;
}

export interface DashboardUpcomingEvent {
  id: number;
  name: string;
  date: string;
  time: string | null;
  location: string | null;
  participants: number;
  type: string;
}

export interface DashboardActivityItem {
  text: string;
  date: string;
  type: 'payment' | 'event' | string;
}

export interface DashboardQuickActions {
  canAddEvent: boolean;
  canRecordPayment: boolean;
  canAddExpense: boolean;
}

export interface DashboardData {
  user: {
    id: number;
    name: string;
    role: string;
  };
  summary: DashboardSummary;
  upcomingEvent: DashboardUpcomingEvent | null;
  recentActivity: DashboardActivityItem[];
  quickActions: DashboardQuickActions;
}

export const useDashboard = (
  params?: {month?: number; year?: number},
): UseQueryResult<DashboardData, Error> =>
  useQuery<DashboardData, Error>({
    queryKey: ['dashboard', params?.month, params?.year],
    queryFn: async (): Promise<DashboardData> => {
      try {
        const response = await api.get('/api/v1/dashboard', {
          params: {
            month: params?.month,
            year: params?.year,
          },
        });
        
        console.log('[useDashboard] Response status:', response.status);
        console.log('[useDashboard] Response headers:', response.headers);
        console.log('[useDashboard] Response data:', response.data);
        console.log('[useDashboard] Response data type:', typeof response.data);
        
        // Handle string response (might be empty or need parsing)
        let responseData = response.data;
        if (typeof responseData === 'string') {
          if (responseData.trim() === '') {
            console.warn('[useDashboard] Empty string response, using defaults');
            responseData = {};
          } else {
            try {
              responseData = JSON.parse(responseData);
            } catch (e) {
              console.error('[useDashboard] Failed to parse string response:', e);
              responseData = {};
            }
          }
        }
        
        // Check if responseData exists
        if (!responseData || (typeof responseData === 'object' && Object.keys(responseData).length === 0)) {
          console.warn('[useDashboard] Empty or invalid response, using defaults');
          // Return default dashboard instead of throwing error
          return {
            user: {id: 0, name: '', role: 'MEMBER'},
            summary: {
              month: '',
              totalCollected: 0,
              totalSpent: 0,
              balance: 0,
              eventsCount: 0,
              membersPaid: 0,
              totalMembers: 0,
              progressPercentage: 0,
            },
            upcomingEvent: null,
            recentActivity: [],
            quickActions: {
              canAddEvent: false,
              canRecordPayment: false,
              canAddExpense: false,
            },
          };
        }
        
        // Check for error in response
        if (responseData.error === true) {
          throw new Error(responseData.message || 'Failed to load dashboard');
        }
        
        // Backend returns: { statusCode, message, error: false, data: { ... } }
        let dashboardData = responseData.data;
        
        // If data is null/undefined but response is successful, try responseData itself
        if (!dashboardData && responseData && typeof responseData === 'object') {
          // Check if the responseData itself is the dashboard object (has user, summary, etc.)
          if (responseData.user || responseData.summary) {
            dashboardData = responseData;
          }
        }
        
        // If no dashboardData found, return a default dashboard object instead of throwing
        if (!dashboardData || (typeof dashboardData === 'object' && Object.keys(dashboardData).length === 0)) {
          console.warn('[useDashboard] No dashboard data found. Using defaults.');
          dashboardData = {}; // Use empty object, defaults will be applied below
        }
        
        // Ensure we return a valid DashboardData object
        const dashboard: DashboardData = {
          user: dashboardData.user || {id: 0, name: '', role: 'MEMBER'},
          summary: dashboardData.summary || {
            month: '',
            totalCollected: 0,
            totalSpent: 0,
            balance: 0,
            eventsCount: 0,
            membersPaid: 0,
            totalMembers: 0,
            progressPercentage: 0,
          },
          upcomingEvent: dashboardData.upcomingEvent || null,
          recentActivity: dashboardData.recentActivity || [],
          quickActions: dashboardData.quickActions || {
            canAddEvent: false,
            canRecordPayment: false,
            canAddExpense: false,
          },
        };
        
        console.log('[useDashboard] Successfully parsed dashboard:', dashboard);
        return dashboard;
      } catch (error: any) {
        console.error('[useDashboard] Error details:', {
          message: error?.message,
          response: error?.response?.data,
          status: error?.response?.status,
        });
        // Return default dashboard instead of throwing to prevent app crash
        return {
          user: {id: 0, name: '', role: 'MEMBER'},
          summary: {
            month: '',
            totalCollected: 0,
            totalSpent: 0,
            balance: 0,
            eventsCount: 0,
            membersPaid: 0,
            totalMembers: 0,
            progressPercentage: 0,
          },
          upcomingEvent: null,
          recentActivity: [],
          quickActions: {
            canAddEvent: false,
            canRecordPayment: false,
            canAddExpense: false,
          },
        };
      }
    },
    retry: 1,
  });


