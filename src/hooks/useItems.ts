import {useQuery, UseQueryResult} from '@tanstack/react-query';
import {api} from '../services/api';
import {Product} from '../data/mockEcommerceData';
import {resolveAssetUrl} from '../utils/media';

interface ItemImage {
  id: number;
  url: string;
}

interface ItemApi {
  id: number;
  category_id: number;
  unit_id: number;
  label_id: number;
  sale_price: string;
  special_price: string | null;
  status: number;
  category_name: string;
  unit_name: string;
  label_name: string;
  label_color: string;
  name: string;
  description: string;
  average_rating: string;
  total_reviews: number;
  images: ItemImage[] | string[];
  discount_persantage: string;
}

const transformItem = (item: ItemApi): Product => {
  const specialPrice = parseFloat(item.special_price || '0');
  const salePrice = parseFloat(item.sale_price || '0');
  const currentPrice = specialPrice > 0 ? specialPrice : salePrice;
  const originalPrice = specialPrice > 0 ? salePrice : undefined;

  let discount: number | undefined;
  if (originalPrice && originalPrice > currentPrice) {
    discount = Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
  } else if (item.discount_persantage) {
    discount = parseFloat(item.discount_persantage) || undefined;
  }

  const firstImage = item.images?.[0];
  const rawUrl = typeof firstImage === 'string' ? firstImage : firstImage?.url ?? '';
  const mainImage = resolveAssetUrl(rawUrl) || rawUrl;

  return {
    id: String(item.id),
    name: item.name || '',
    imageUrl: mainImage,
    price: currentPrice,
    originalPrice,
    discount,
    inWishlist: false,
    rating: parseFloat(item.average_rating || '0') || undefined,
    categoryId: String(item.category_id),
    category: item.category_name || undefined,
    unit: item.unit_name || undefined,
    unitId: item.unit_id || undefined,
  };
};

export const useItems = (categoryId?: string): UseQueryResult<Product[], Error> =>
  useQuery<Product[], Error>({
    queryKey: ['items', categoryId ?? 'all'],
    queryFn: async (): Promise<Product[]> => {
      try {
        const params: Record<string, string> = {};
        if (categoryId) {
          params.category_id = categoryId;
        }
        const response = await api.get<any>('/api/items', {params});
        const root = response?.data ?? response;

        let items: ItemApi[] = [];
        if (Array.isArray(root?.data?.data)) {
          items = root.data.data;
        } else if (Array.isArray(root?.data)) {
          items = root.data;
        } else if (Array.isArray(root)) {
          items = root;
        }

        return items.map(transformItem);
      } catch (error: any) {
        console.error('[useItems] Error:', error?.message);
        return [];
      }
    },
    enabled: !!categoryId,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });
