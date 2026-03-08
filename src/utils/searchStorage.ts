import AsyncStorage from '@react-native-async-storage/async-storage';

const RECENT_SEARCHES_KEY = 'ecommerce.recent.searches';
const MAX_RECENT_SEARCHES = 10;

/**
 * Get recent searches from storage
 */
export const getRecentSearches = async (): Promise<string[]> => {
  try {
    const data = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
    if (data) {
      const searches = JSON.parse(data);
      return Array.isArray(searches) ? searches : [];
    }
    return [];
  } catch (error) {
    console.error('Error getting recent searches:', error);
    return [];
  }
};

/**
 * Save a search query to recent searches
 */
export const saveRecentSearch = async (query: string): Promise<void> => {
  try {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    const recentSearches = await getRecentSearches();
    
    // Remove if already exists
    const filtered = recentSearches.filter(s => s.toLowerCase() !== trimmedQuery.toLowerCase());
    
    // Add to beginning
    const updated = [trimmedQuery, ...filtered].slice(0, MAX_RECENT_SEARCHES);
    
    await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving recent search:', error);
  }
};

/**
 * Clear all recent searches
 */
export const clearRecentSearches = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch (error) {
    console.error('Error clearing recent searches:', error);
  }
};

/**
 * Remove a specific search from recent searches
 */
export const removeRecentSearch = async (query: string): Promise<void> => {
  try {
    const recentSearches = await getRecentSearches();
    const filtered = recentSearches.filter(s => s !== query);
    await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing recent search:', error);
  }
};

