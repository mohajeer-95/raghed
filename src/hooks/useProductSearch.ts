import {useState, useEffect, useRef, useCallback} from 'react';
import {useQuery} from '@tanstack/react-query';
import {api, API_BASE_URL} from '../services/api';
import {ProductSearchResult} from '../components/ecommerce/ProductSearchCard';

export interface SearchItem {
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
  images: Array<{id: number; url: string}> | string[];
  discount_persantage: string;
}

export interface SearchResponse {
  status: boolean;
  message: string;
  data: {
    current_page: number;
    data: SearchItem[];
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

interface UseProductSearchOptions {
  debounceMs?: number;
  minQueryLength?: number;
  min_price?: number;
  max_price?: number;
  sort_by?: 'sale_price' | 'name' | 'created_at';
  sort_direction?: 'asc' | 'desc';
  category_id?: number;
}

interface UseProductSearchReturn {
  query: string;
  setQuery: (query: string) => void;
  results: ProductSearchResult[];
  loading: boolean;
  error: string | null;
  search: (query: string) => Promise<void>;
  total: number;
  currentPage: number;
  lastPage: number;
}

/**
 * Custom hook for product search with debouncing and request cancellation
 */
export const useProductSearch = (
  options: UseProductSearchOptions = {},
): UseProductSearchReturn => {
  const {debounceMs = 300, minQueryLength = 1, min_price, max_price, sort_by, sort_direction, category_id} = options;

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [results, setResults] = useState<ProductSearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Debounce query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, debounceMs]);

  // Build query parameters
  const searchParams: Record<string, any> = {};
  if (debouncedQuery.trim().length >= minQueryLength) {
    searchParams.query = debouncedQuery.trim();
  }
  if (min_price !== undefined) {
    searchParams.min_price = min_price;
  }
  if (max_price !== undefined) {
    searchParams.max_price = max_price;
  }
  if (sort_by) {
    searchParams.sort_by = sort_by;
  }
  if (sort_direction) {
    searchParams.sort_direction = sort_direction;
  }
  if (category_id) {
    searchParams.category_id = category_id;
  }
  searchParams.page = 1;
  searchParams.per_page = 20;

  const {data, isLoading, error: queryError} = useQuery<SearchResponse, Error>({
    queryKey: ['product-search', debouncedQuery, min_price, max_price, sort_by, sort_direction, category_id],
    queryFn: async () => {
      if (debouncedQuery.trim().length < minQueryLength && !min_price && !max_price && !category_id) {
        return {
          status: false,
          message: 'No search criteria',
          data: {
            current_page: 1,
            data: [],
            first_page_url: '',
            from: 0,
            last_page: 1,
            last_page_url: '',
            links: [],
            next_page_url: null,
            path: '',
            per_page: 20,
            prev_page_url: null,
            to: 0,
            total: 0,
          },
        };
      }

      try {
        const response = await api.get<SearchResponse>('/api/items', {
          params: searchParams,
        });

        console.log('[useProductSearch] Response:', response.data);
        return response.data;
      } catch (err: any) {
        console.error('[useProductSearch] Search error:', err);
        throw err;
      }
    },
    enabled: debouncedQuery.trim().length >= minQueryLength || min_price !== undefined || max_price !== undefined || category_id !== undefined,
    retry: false,
  });

  // Transform API response to ProductSearchResult
  useEffect(() => {
    if (data?.status && data.data?.data) {
      const transformedResults: ProductSearchResult[] = data.data.data.map((item: SearchItem) => {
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

        // Get the first image and build full URL if needed
        let mainImage = '';
        if (item.images && Array.isArray(item.images) && item.images.length > 0) {
          const firstImage = item.images[0];
          let imageUrl = '';
          
          // Handle both formats: array of objects {id, url} or array of strings
          if (typeof firstImage === 'object' && firstImage !== null && 'url' in firstImage) {
            // Format: {id: number, url: string}
            imageUrl = firstImage.url;
          } else if (typeof firstImage === 'string') {
            // Format: string
            imageUrl = firstImage;
          }
          
          // Check if imageUrl is a valid string
          if (imageUrl && typeof imageUrl === 'string' && imageUrl.trim() !== '') {
            // If image URL is relative, prepend base URL
            if (!imageUrl.startsWith('http://') && !imageUrl.startsWith('https://')) {
              // Remove leading slash if present to avoid double slashes
              const cleanUrl = imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl;
              mainImage = `${API_BASE_URL}/${cleanUrl}`;
            } else {
              mainImage = imageUrl;
            }
          }
        }

        return {
          productId: String(item.id),
          name: item.name || '',
          mainImage: mainImage,
          price: currentPrice,
          discount: discount,
          category: item.category_name || '',
          rating: parseFloat(item.average_rating || '0') || undefined,
          inWishlist: false, // Will be updated from wishlist storage
        };
      });

      setResults(transformedResults);
      setError(null);
    } else if (data && !data.status) {
      setResults([]);
      setError(data.message || 'Search failed');
    } else if (queryError) {
      setResults([]);
      if (queryError.message === 'Network request failed' || (queryError as any).isNetworkError) {
        setError('No internet connection. Please check your network.');
      } else {
        setError('Failed to search products. Please try again.');
      }
    } else {
      setResults([]);
      setError(null);
    }
  }, [data, queryError]);

  const search = useCallback(
    async (searchQuery: string) => {
      setQuery(searchQuery);
    },
    [],
  );

  return {
    query,
    setQuery,
    results,
    loading: isLoading,
    error,
    search,
    total: data?.data?.total || 0,
    currentPage: data?.data?.current_page || 1,
    lastPage: data?.data?.last_page || 1,
  };
};
