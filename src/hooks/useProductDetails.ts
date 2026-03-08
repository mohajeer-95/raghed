import {useQuery, UseQueryResult} from '@tanstack/react-query';
import {api} from '../services/api';
import {ProductDetails} from '../data/mockProductDetails';
import {resolveAssetUrl} from '../utils/media';

export interface ItemDetailsResponse {
  status: boolean;
  message: string;
  data: {
    current_page: number;
    data: Array<{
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
    }>;
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: Array<{
      url: string | null;
      label: string;
      active: boolean;
    }>;
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  };
}

export const useProductDetails = (
  productId: string,
): UseQueryResult<ProductDetails, Error> =>
  useQuery<ProductDetails, Error>({
    queryKey: ['product-details', productId],
    queryFn: async (): Promise<ProductDetails> => {
      try {
        const response = await api.get<ItemDetailsResponse>('/api/items', {
          params: {id: productId},
        });

        console.log('[useProductDetails] Response status:', response.status);
        console.log('[useProductDetails] Response data:', response.data);

        const responseData = response.data;

        // Extract the first item from the response (API returns array)
        let item = null;
        if (responseData?.status && responseData.data?.data && responseData.data.data.length > 0) {
          item = responseData.data.data[0];
        }

        if (!item) {
          throw new Error('Product not found');
        }

        // Determine the actual price
        const specialPrice = parseFloat(item.special_price || '0');
        const salePrice = parseFloat(item.sale_price || '0');
        const currentPrice = specialPrice > 0 ? specialPrice : salePrice;
        const originalPrice = specialPrice > 0 ? salePrice : undefined;

        // Calculate discount percentage
        let discount: number | undefined;
        if (originalPrice && originalPrice > currentPrice) {
          discount = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
        } else if (item.discount_persantage) {
          const discountStr = item.discount_persantage.replace('%', '').trim();
          discount = parseFloat(discountStr) || undefined;
        }

        // Get images - handle both string array and object array formats
        let mainImageRaw: string = '';
        let imagesArray: string[] = [];
        
        if (item.images && item.images.length > 0) {
          // Check if images is an array of objects (e.g., {id: number, image_path: string})
          if (typeof item.images[0] === 'object' && item.images[0] !== null) {
            // Extract image_path from objects
            imagesArray = item.images
              .map((img: any) => {
                if (typeof img === 'object' && img !== null) {
                  return img.image_path || img.url || img.path || '';
                }
                return '';
              })
              .filter((url: string) => url !== '');
            mainImageRaw = imagesArray[0] || '';
          } else {
            // Images is an array of strings
            imagesArray = item.images as string[];
            mainImageRaw = imagesArray[0] || '';
          }
        }
        
        // Resolve asset URL and ensure it's a string
        const mainImage = typeof mainImageRaw === 'string' 
          ? (resolveAssetUrl(mainImageRaw) || mainImageRaw) 
          : '';
        const images = imagesArray.length > 0 
          ? imagesArray.map(img => resolveAssetUrl(img) || img).filter(Boolean) 
          : (mainImage ? [mainImage] : []);

        // Transform to ProductDetails interface
        const productDetails: ProductDetails = {
          productId: String(item.id),
          name: item.name || '',
          mainImage: mainImage,
          images: images,
          price: currentPrice,
          originalPrice: originalPrice,
          discount: discount,
          unit: item.unit_name || 'unit',
          unitId: item.unit_id,
          category: item.category_name || '',
          rating: parseFloat(item.average_rating || '0') || 0,
          reviewCount: item.total_reviews || 0,
          description: item.description || '',
          inStock: item.status === 1,
          stockCount: undefined, // API doesn't provide stock count
          inWishlist: false, // Will be updated from wishlist storage
          tags: item.label_name ? [item.label_name] : undefined,
        };

        console.log('[useProductDetails] Transformed product:', productDetails);
        return productDetails;
      } catch (error: any) {
        console.error('[useProductDetails] Error details:', {
          message: error?.message,
          response: error?.response?.data,
          status: error?.response?.status,
        });
        throw error;
      }
    },
    retry: 1,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
  });

