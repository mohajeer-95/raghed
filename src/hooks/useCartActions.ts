import {useCallback} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {cartService} from '../services/cart';
import {CART_ITEMS_QUERY_KEY} from '../context/CartContext';
import Toast from 'react-native-toast-message';

/**
 * Hook for cart actions with automatic query invalidation
 * Use this hook whenever you need to add/update/remove cart items
 */
export const useCartActions = () => {
  const queryClient = useQueryClient();

  const invalidateCart = useCallback(() => {
    queryClient.invalidateQueries({queryKey: CART_ITEMS_QUERY_KEY});
  }, [queryClient]);

  const addToCart = useCallback(
    async (payload: {
      item_id: number | string;
      unit_id?: number | string;
      quantity: number;
    }) => {
      try {
        await cartService.addToCart(payload);
        // Invalidate cart queries to refresh cart items and count
        invalidateCart();
        return true;
      } catch (error: any) {
        console.error('[useCartActions] Add to cart error:', error);
        throw error;
      }
    },
    [invalidateCart],
  );

  const updateQuantity = useCallback(
    async (payload: {
      cart_id?: number | string;
      item_id: number | string;
      quantity: number;
    }) => {
      try {
        await cartService.updateQuantity(payload);
        // Invalidate cart queries to refresh cart items and count
        invalidateCart();
        return true;
      } catch (error: any) {
        console.error('[useCartActions] Update quantity error:', error);
        throw error;
      }
    },
    [invalidateCart],
  );

  const removeItem = useCallback(
    async (payload: {item_id: number | string}) => {
      try {
        await cartService.removeItem(payload);
        // Invalidate cart queries to refresh cart items and count
        invalidateCart();
        return true;
      } catch (error: any) {
        console.error('[useCartActions] Remove item error:', error);
        throw error;
      }
    },
    [invalidateCart],
  );

  return {
    addToCart,
    updateQuantity,
    removeItem,
    invalidateCart,
  };
};

