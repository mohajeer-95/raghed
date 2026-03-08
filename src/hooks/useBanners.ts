import {useQuery, UseQueryResult} from '@tanstack/react-query';
import {api} from '../services/api';
import {Banner} from '../data/mockEcommerceData';

export interface BannerItem {
  banner_id: number;
  image: string;
  link: string;
  status: boolean;
}

export interface BannersResponse {
  success: boolean;
  data: BannerItem[];
}

export const useBanners = (): UseQueryResult<Banner[], Error> =>
  useQuery<Banner[], Error>({
    queryKey: ['banners'],
    queryFn: async (): Promise<Banner[]> => {
      try {
        const response = await api.get<BannersResponse>('/api/banners');

        console.log('[useBanners] Response status:', response.status);
        console.log('[useBanners] Response data:', response.data);

        const responseData = response.data;

        // Handle response structure
        let banners: BannerItem[] = [];

        if (responseData) {
          // Check if response has success/data structure
          if (responseData.success && Array.isArray(responseData.data)) {
            banners = responseData.data.filter(banner => banner.status === true); // Only active banners
          }
          // If response is directly an array (fallback)
          else if (Array.isArray(responseData)) {
            banners = (responseData as any).filter((banner: BannerItem) => banner.status === true);
          }
        }

        // Transform API response to match Banner interface
        const transformedBanners: Banner[] = banners.map((item: BannerItem) => {
          // Parse the link to determine action type and target
          let actionType: 'category' | 'product' | 'url' = 'url';
          let actionTarget: string = item.link;

          // Parse link to extract product ID or category ID
          // Example links:
          // - "https://ragheed/item/6" -> product with ID 6
          // - "https://ragheed/category/5" -> category with ID 5
          // - External URLs -> url action
          try {
            // Use regex to parse URL instead of URL constructor for React Native compatibility
            const urlMatch = item.link.match(/https?:\/\/[^\/]+(\/.*)?/);
            if (urlMatch && urlMatch[1]) {
              const path = urlMatch[1];
              const pathParts = path.split('/').filter((part: string) => part && part.trim() !== '');

              if (pathParts.length >= 2) {
                const resourceType = pathParts[pathParts.length - 2]; // "item" or "category"
                const resourceId = pathParts[pathParts.length - 1]; // ID

                if (resourceType === 'item') {
                  actionType = 'product';
                  actionTarget = resourceId;
                } else if (resourceType === 'category') {
                  actionType = 'category';
                  actionTarget = resourceId;
                } else {
                  // Keep as URL for external links
                  actionType = 'url';
                  actionTarget = item.link;
                }
              } else if (pathParts.length === 1) {
                // Single path part might be an ID
                const possibleId = pathParts[0];
                if (!isNaN(Number(possibleId))) {
                  // Assume it's a product ID if it's a number
                  actionType = 'product';
                  actionTarget = possibleId;
                } else {
                  actionType = 'url';
                  actionTarget = item.link;
                }
              }
            } else {
              // No path found, treat as external URL
              actionType = 'url';
              actionTarget = item.link;
            }
          } catch (error) {
            // If URL parsing fails, treat as external URL
            console.warn('[useBanners] Failed to parse link:', item.link, error);
            actionType = 'url';
            actionTarget = item.link;
          }

          return {
            id: String(item.banner_id),
            imageUrl: item.image,
            title: '', // API doesn't provide title, can be empty or generated
            subtitle: undefined,
            actionType: actionType,
            actionTarget: actionTarget,
          };
        });

        console.log('[useBanners] Transformed banners:', transformedBanners);
        return transformedBanners;
      } catch (error: any) {
        console.error('[useBanners] Error details:', {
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

