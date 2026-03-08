import {useMutation, useQueryClient} from '@tanstack/react-query';
import {api} from '../services/api';
import Toast from 'react-native-toast-message';

export interface AddFavoriteResponse {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?: any;
}

export interface RemoveFavoriteResponse {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?: any;
}

/**
 * Hook to add item to favorites
 */
export const useAddFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation<AddFavoriteResponse, Error, string>({
    mutationFn: async (itemId: string) => {
      try {
        const response = await api.post<AddFavoriteResponse>('/api/favorites/add', {
          item_id: parseInt(itemId, 10),
        });

        console.log('[useAddFavorite] Response:', response.data);
        return response.data;
      } catch (error: any) {
        console.error('[useAddFavorite] Error:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      // Invalidate favorites list to refetch
      queryClient.invalidateQueries({queryKey: ['favorites']});
      // Also invalidate popular deals and product details that might show wishlist status
      queryClient.invalidateQueries({queryKey: ['popular-deals']});
      queryClient.invalidateQueries({queryKey: ['product-details']});
      
      Toast.show({
        type: 'success',
        text1: 'Added to favorites',
        text2: 'Item has been added to your favorites',
      });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to add to favorites';
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
      });
    },
  });
};

/**
 * Hook to remove item from favorites
 */
export const useRemoveFavorite = () => {
  const queryClient = useQueryClient();

  return useMutation<RemoveFavoriteResponse, Error, string>({
    mutationFn: async (itemId: string) => {
      try {
        // API expects DELETE /api/favorites/{favoriteId} with item_id in body
        // Using itemId in URL path (assuming API accepts it) and also sending item_id in body
        const response = await api.delete<RemoveFavoriteResponse>(
          `/api/favorites/${itemId}`,
          {
            item_id: parseInt(itemId, 10),
          },
        );

        console.log('[useRemoveFavorite] Response:', response.data);
        return response.data;
      } catch (error: any) {
        console.error('[useRemoveFavorite] Error:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      // Invalidate favorites list to refetch
      queryClient.invalidateQueries({queryKey: ['favorites']});
      // Also invalidate popular deals and product details that might show wishlist status
      queryClient.invalidateQueries({queryKey: ['popular-deals']});
      queryClient.invalidateQueries({queryKey: ['product-details']});
      
      Toast.show({
        type: 'info',
        text1: 'Removed from favorites',
        text2: 'Item has been removed from your favorites',
      });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || error?.message || 'Failed to remove from favorites';
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: errorMessage,
      });
    },
  });
};

/**
 * Hook to toggle favorite status
 */
export const useToggleFavorite = () => {
  const addFavorite = useAddFavorite();
  const removeFavorite = useRemoveFavorite();

  return {
    toggle: async (itemId: string, isCurrentlyFavorite: boolean) => {
      if (isCurrentlyFavorite) {
        return removeFavorite.mutateAsync(itemId);
      } else {
        return addFavorite.mutateAsync(itemId);
      }
    },
    isLoading: addFavorite.isPending || removeFavorite.isPending,
  };
};

