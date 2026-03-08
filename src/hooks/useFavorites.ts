import {useQuery, UseQueryResult} from '@tanstack/react-query';
import {api} from '../services/api';
import {Product} from '../data/mockEcommerceData';
import {resolveAssetUrl} from '../utils/media';

export interface FavoriteItem {
  id: number;
  category_id: number;
  unit_id: number;
  label_id: number;
  sale_price: string;
  special_price: string;
  status: number;
  created_at: string;
  updated_at: string;
  category_name: string;
  unit_name: string;
  label_name: string | null;
  label_color: string | null;
  name: string;
  description: string;
  average_rating: string;
  total_reviews: number;
  images: string[];
  discount_persantage: string;
}

export interface FavoritesResponse {
  success?: boolean;
  status?: boolean;
  message?: string;
  data?: FavoriteItem[] | {
    current_page?: number;
    data?: FavoriteItem[];
    total?: number;
  };
}

export const useFavorites = (): UseQueryResult<Product[], Error> =>
  useQuery<Product[], Error>({
    queryKey: ['favorites'],
    queryFn: async (): Promise<Product[]> => {
      try {
        const response = await api.get<FavoritesResponse>('/api/favorites/list');

        console.log('[useFavorites] Response status:', response.status);
        console.log('[useFavorites] Response data:', response.data);

        const responseData = response.data;

        // Handle different response structures
        let favorites: FavoriteItem[] = [];

        if (responseData) {
          // If response has success/data structure with array
          if ((responseData.success || responseData.status) && Array.isArray(responseData.data)) {
            favorites = responseData.data;
          }
          // If response has paginated structure
          else if (responseData.data && typeof responseData.data === 'object' && 'data' in responseData.data) {
            const paginatedData = responseData.data as any;
            if (Array.isArray(paginatedData.data)) {
              favorites = paginatedData.data;
            }
          }
          // If response is directly an array (fallback)
          else if (Array.isArray(responseData)) {
            favorites = responseData as any;
          }
        }

        // Transform API response to match Product interface
        const transformedProducts: Product[] = favorites.map((item: FavoriteItem) => {
          // Determine the actual price (use special_price if available and > 0, otherwise sale_price)
          const specialPrice = parseFloat(item.special_price || '0');
          const salePrice = parseFloat(item.sale_price || '0');
          const currentPrice = specialPrice > 0 ? specialPrice : salePrice;
          const originalPrice = specialPrice > 0 ? salePrice : undefined;

          // Calculate discount percentage if original price exists
          let discount: number | undefined;
          if (originalPrice && originalPrice > currentPrice) {
            discount = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
          } else if (item.discount_persantage) {
            // Parse discount percentage string (e.g., "33.33%")
            const discountStr = item.discount_persantage.replace('%', '').trim();
            discount = parseFloat(discountStr) || undefined;
          }

          // Get the first image as the main image
          const mainImageRaw = item.images && item.images.length > 0 ? item.images[0] : '';
          const mainImage = resolveAssetUrl(mainImageRaw) || mainImageRaw;

          return {
            id: String(item.id),
            name: item.name || '',
            imageUrl: mainImage,
            price: currentPrice,
            originalPrice: originalPrice,
            discount: discount,
            inWishlist: true, // All items in favorites are in wishlist
            rating: parseFloat(item.average_rating || '0') || undefined,
            categoryId: String(item.category_id),
            category: item.category_name || undefined,
            unit: item.unit_name || undefined,
            unitId: item.unit_id || undefined,
          };
        });

        console.log('[useFavorites] Transformed products:', transformedProducts);
        return transformedProducts;
      } catch (error: any) {
        console.error('[useFavorites] Error details:', {
          message: error?.message,
          response: error?.response?.data,
          status: error?.response?.status,
        });
        // Return empty array instead of throwing to prevent app crash
        return [];
      }
    },
    retry: 1,
    staleTime: 2 * 60 * 1000, // Consider data fresh for 2 minutes
  });

