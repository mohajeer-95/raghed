import {useQuery, UseQueryResult} from '@tanstack/react-query';
import {api} from '../services/api';
import {Product} from '../data/mockEcommerceData';
import {resolveAssetUrl} from '../utils/media';

export interface PopularDealItem {
  id: number;
  sale_price: string;
  special_price: string;
  label_id: number;
  unit_id: number;
  category_name: string;
  unit_name: string;
  label_name: string;
  label_color: string;
  name: string;
  description: string;
  average_rating: string;
  total_reviews: number;
  images: string[];
  discount_persantage: string;
}

export const usePopularDeals = (): UseQueryResult<Product[], Error> =>
  useQuery<Product[], Error>({
    queryKey: ['popular-deals'],
    queryFn: async (): Promise<Product[]> => {
      try {
        const response = await api.get<PopularDealItem[]>('/api/popular-deals');

        console.log('[usePopularDeals] Response status:', response.status);
        console.log('[usePopularDeals] Response data:', response.data);

        const responseData = response.data;

        // Handle different response structures
        let products: PopularDealItem[] = [];

        if (responseData) {
          // If response is directly an array
          if (Array.isArray(responseData)) {
            products = responseData;
          }
          // If response has success/data structure
          else if (responseData && typeof responseData === 'object' && 'data' in responseData) {
            const data = (responseData as any).data;
            if (Array.isArray(data)) {
              products = data;
            }
          }
        }

        // Transform API response to match Product interface
        const transformedProducts: Product[] = products.map((item: PopularDealItem) => {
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
            discount = parseFloat(item.discount_persantage) || undefined;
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
            inWishlist: false, // Will be updated from wishlist storage
            rating: parseFloat(item.average_rating || '0') || undefined,
            categoryId: String(item.label_id), // Using label_id as categoryId
            category: item.category_name || undefined,
            unit: item.unit_name || undefined,
            unitId: item.unit_id || undefined,
          };
        });

        console.log('[usePopularDeals] Transformed products:', transformedProducts);
        return transformedProducts;
      } catch (error: any) {
        console.error('[usePopularDeals] Error details:', {
          message: error?.message,
          response: error?.response?.data,
          status: error?.response?.status,
        });
        // Return empty array instead of throwing to prevent app crash
        return [];
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
  });

