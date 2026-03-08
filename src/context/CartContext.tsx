import React, {createContext, useContext, useMemo, useCallback} from 'react';
import {useQuery, useQueryClient} from '@tanstack/react-query';
import {cartService} from '../services/cart';
import {useAuth} from './AuthContext';

export type CartItem = {
  id: string;
  name: string;
  unitText?: string;
  price: number;
  quantity: number;
  image?: string;
  item_id?: number;
  unit_id?: number;
};

interface CartContextValue {
  cartItems: CartItem[];
  cartItemCount: number;
  refreshCart: () => void;
  invalidateCart: () => void;
  isLoading: boolean;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

// Shared query key for cart items
export const CART_ITEMS_QUERY_KEY = ['cart', 'items'];

// Transform API response to CartItem[]
const transformCartItems = (res: any): CartItem[] => {
  const dataArray = res?.data || res;
  if (!Array.isArray(dataArray) || dataArray.length === 0) {
    return [];
  }

  return dataArray.map((c: any, index: number) => {
    const salePrice = Number(c.sale_price ?? c.price ?? 0);
    const specialPrice = Number(c.special_price ?? 0);
    const price = specialPrice > 0 ? specialPrice : salePrice;
    const images: string[] = Array.isArray(c.images) ? c.images : [];
    const unitText =
      c.unit_text ??
      c.unit_name ??
      c.unitTitle ??
      c.unit_title ??
      c.unit ??
      c.unit_label ??
      '';

    return {
      id: String(c.cart_id ?? c.id ?? index),
      name: c.name ?? `Item ${index + 1}`,
      unitText: typeof unitText === 'string' ? unitText : '',
      price,
      quantity: Number(c.quantity ?? 1),
      image: images[0],
      item_id: c.item_id ?? c.id,
      unit_id: c.unit_id,
    };
  });
};

export const CartProvider: React.FC<React.PropsWithChildren> = ({children}) => {
  const queryClient = useQueryClient();
  const {isAuthenticated} = useAuth();

  // Clear cart cache when user logs out
  React.useEffect(() => {
    if (!isAuthenticated) {
      queryClient.setQueryData(CART_ITEMS_QUERY_KEY, []);
      queryClient.removeQueries({queryKey: CART_ITEMS_QUERY_KEY});
    }
  }, [isAuthenticated, queryClient]);

  // Fetch cart items - only when user is authenticated
  const {
    data: cartItems = [],
    isLoading,
    refetch: refetchCart,
  } = useQuery({
    queryKey: CART_ITEMS_QUERY_KEY,
    queryFn: async () => {
      try {
        const res = await cartService.getCartItems();
        return transformCartItems(res);
      } catch (error) {
        console.error('[CartContext] Error fetching cart items:', error);
        return [];
      }
    },
    enabled: isAuthenticated, // Only fetch when user is authenticated
    staleTime: 30 * 1000, // 30 seconds
    refetchInterval: isAuthenticated ? 60 * 1000 : false, // Only refetch when authenticated
  });

  // Calculate total count from items
  const cartItemCount = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [cartItems]);

  // Invalidate cart queries (triggers refetch)
  const invalidateCart = useCallback(() => {
    if (!isAuthenticated) return; // Don't invalidate if user is not authenticated
    queryClient.invalidateQueries({queryKey: CART_ITEMS_QUERY_KEY});
  }, [queryClient, isAuthenticated]);

  // Refresh cart manually
  const refreshCart = useCallback(() => {
    if (!isAuthenticated) return; // Don't refresh if user is not authenticated
    invalidateCart();
    refetchCart();
  }, [invalidateCart, refetchCart, isAuthenticated]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        cartItemCount,
        refreshCart,
        invalidateCart,
        isLoading,
      }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

