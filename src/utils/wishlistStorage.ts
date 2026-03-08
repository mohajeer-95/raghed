import AsyncStorage from '@react-native-async-storage/async-storage';

const WISHLIST_STORAGE_KEY = 'ecommerce.wishlist.items';

/**
 * Get wishlist items from storage
 */
export const getWishlistItems = async (): Promise<string[]> => {
  try {
    const stored = await AsyncStorage.getItem(WISHLIST_STORAGE_KEY);
    if (stored) {
      const items = JSON.parse(stored);
      return Array.isArray(items) ? items : [];
    }
    return [];
  } catch (error) {
    console.error('Error getting wishlist items:', error);
    return [];
  }
};

/**
 * Save wishlist items to storage
 */
export const saveWishlistItems = async (items: string[]): Promise<void> => {
  try {
    await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(items));
  } catch (error) {
    console.error('Error saving wishlist items:', error);
  }
};

/**
 * Add item to wishlist
 */
export const addToWishlist = async (productId: string): Promise<string[]> => {
  const items = await getWishlistItems();
  if (!items.includes(productId)) {
    const updated = [...items, productId];
    await saveWishlistItems(updated);
    return updated;
  }
  return items;
};

/**
 * Remove item from wishlist
 */
export const removeFromWishlist = async (productId: string): Promise<string[]> => {
  const items = await getWishlistItems();
  const updated = items.filter(id => id !== productId);
  await saveWishlistItems(updated);
  return updated;
};

/**
 * Toggle item in wishlist
 */
export const toggleWishlist = async (productId: string): Promise<boolean> => {
  const items = await getWishlistItems();
  const isInWishlist = items.includes(productId);
  
  if (isInWishlist) {
    await removeFromWishlist(productId);
    return false;
  } else {
    await addToWishlist(productId);
    return true;
  }
};

/**
 * Check if item is in wishlist
 */
export const isInWishlist = async (productId: string): Promise<boolean> => {
  const items = await getWishlistItems();
  return items.includes(productId);
};

