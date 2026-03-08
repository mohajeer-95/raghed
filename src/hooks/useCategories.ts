import {useQuery, UseQueryResult} from '@tanstack/react-query';
import {api} from '../services/api';
import {Category} from '../data/mockEcommerceData';
import {resolveAssetUrl} from '../utils/media';

export interface CategoryItem {
  id: number;
  title: string;
  description?: string;
  image: string;
  background_image?: string;
  color: string;
  status: number;
  created_at: string;
}

export interface CategoriesResponse {
  success: boolean;
  message: string;
  data: {
    current_page: number;
    data: CategoryItem[];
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

export const useCategories = (): UseQueryResult<Category[], Error> =>
  useQuery<Category[], Error>({
    queryKey: ['categories'],
    queryFn: async (): Promise<Category[]> => {
      try {
        const response = await api.get<CategoriesResponse>('/api/categories');

        console.log('[useCategories] Response status:', response.status);
        console.log('[useCategories] Response data:', response.data);

        const responseData = response.data;

        // Handle paginated response structure
        let categories: CategoryItem[] = [];

        if (responseData) {
          // Check if response has success/data structure with pagination
          if (responseData.success && responseData.data && Array.isArray(responseData.data.data)) {
            categories = responseData.data.data;
          }
          // If response is directly an array (fallback)
          else if (Array.isArray(responseData)) {
            categories = responseData as any;
          }
          // If response has data property that's an array (fallback)
          else if (responseData.data && Array.isArray(responseData.data)) {
            categories = responseData.data as any;
          }
        }

        // Transform API response to match Category interface
        const transformedCategories: Category[] = categories.map((item: CategoryItem) => {
          // API can provide:
          // - image: icon (often small PNG/SVG)
          // - background_image: background/photo for category tile
          const iconUrlRaw = item.image || '';
          const backgroundUrlRaw = item.background_image || item.image || '';
          const imageUrl = backgroundUrlRaw || 'https://via.placeholder.com/150';

          // Get category name (map title to name)
          const categoryName = item.title || '';

          // Use color from API, or generate one if not provided
          const getColorFromName = (name: string): string => {
            const categoryColors = [
              colors.categoryRed,
              colors.categoryTeal,
              colors.categoryBlue,
              colors.categorySalmon,
              colors.categoryMint,
              colors.categoryYellow,
              colors.categoryPurple,
              colors.categorySkyBlue,
            ];
            const index = name.length % categoryColors.length;
            return categoryColors[index];
          };
          const color = item.color || getColorFromName(categoryName);

          return {
            id: String(item.id),
            name: categoryName,
            // keep imageUrl populated for older components; prefer backgroundUrl for Home tiles
            imageUrl: resolveAssetUrl(imageUrl) || imageUrl,
            color: color,
            backgroundUrl: resolveAssetUrl(backgroundUrlRaw) || backgroundUrlRaw,
            iconUrl: resolveAssetUrl(iconUrlRaw) || iconUrlRaw,
            secondaryTitle: item.description || undefined,
          };
        });

        console.log('[useCategories] Transformed categories:', transformedCategories);
        return transformedCategories;
      } catch (error: any) {
        console.error('[useCategories] Error details:', {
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

