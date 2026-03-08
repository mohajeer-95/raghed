/**
 * Mock data for MainScreen (E-commerce)
 * Temporary data until API integration
 */
import colors from '../theme/colors';

export interface Banner {
  id: string;
  imageUrl: string;
  title: string;
  subtitle?: string;
  actionType?: 'category' | 'product' | 'url'; // Action type
  actionTarget?: string; // categoryId or productId or URL
}

export interface Category {
  id: string;
  name: string;
  /**
   * Legacy/compat: image for category (used by some screens).
   * On Home categories card we treat this as the background image when backgroundUrl is not provided.
   */
  imageUrl: string;
  color: string; // Gradient color or solid color
  /**
   * Optional background image for category (used for Home category card).
   */
  backgroundUrl?: string;
  /**
   * Optional icon image for category (used for Home category card icon).
   */
  iconUrl?: string;
  /**
   * Optional tag line (e.g., FRESH / ORGANIC) for Home category card.
   */
  secondaryTitle?: string;
}

export interface Product {
  id: string;
  name: string;
  imageUrl: string;
  price: number;
  originalPrice?: number;
  discount?: number; // Percentage discount
  inWishlist?: boolean;
  rating?: number;
  categoryId?: string; // Category ID for filtering
  category?: string; // Category name
  /**
   * Unit label shown under product name on some cards (e.g., "1.50 lbs", "dozen").
   */
  unit?: string;
  /**
   * Unit ID for API requests (e.g., add to cart).
   */
  unitId?: number | string;
}

export interface ActiveOrder {
  id: string;
  orderNumber: string;
  status: string;
  estimatedTime?: string;
}

export const mockBanners: Banner[] = [
  {
    id: '1',
    imageUrl: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e4?w=800',
    title: '10% off on your first purchase',
    subtitle: 'Use code FIRST10',
    actionType: 'category',
    actionTarget: '1', // Navigate to Fruits category
  },
  {
    id: '2',
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800',
    title: 'Free delivery on orders above $50',
    subtitle: 'Shop now and save',
    actionType: 'product',
    actionTarget: '1', // Navigate to product with id '1' (Organic Bananas)
  },
  {
    id: '3',
    imageUrl: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800',
    title: 'Fresh produce daily',
    subtitle: 'Best quality guaranteed',
    actionType: 'category',
    actionTarget: '2', // Navigate to Vegetables category
  },
];

export const mockCategories: Category[] = [
  {
    id: '1',
    name: 'Fruits',
    imageUrl: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=200',
    color: colors.categoryRed,
  },
  {
    id: '2',
    name: 'Vegetables',
    imageUrl: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=200',
    color: colors.categoryTeal,
  },
  {
    id: '3',
    name: 'Dairy',
    imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200',
    color: colors.categoryOrange,
  },
  {
    id: '4',
    name: 'Meat',
    imageUrl: 'https://images.unsplash.com/photo-1603048297172-c92544744319?w=200',
    color: colors.categoryPink,
  },
  {
    id: '5',
    name: 'Beverages',
    imageUrl: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=200',
    color: colors.categoryLightGreen,
  },
  {
    id: '6',
    name: 'Snacks',
    imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=200',
    color: colors.categoryCoral,
  },
  {
    id: '7',
    name: 'Bakery',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200',
    color: colors.categoryLightYellow,
  },
  {
    id: '8',
    name: 'Frozen',
    imageUrl: 'https://images.unsplash.com/photo-1574781330855-d0db8cc4a4a6?w=200',
    color: colors.categoryLightBlue,
  },
];

export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Organic Bananas',
    imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=400',
    price: 2.99,
    originalPrice: 3.49,
    discount: 15,
    inWishlist: false,
    rating: 4.5,
    categoryId: '1',
    category: 'Fruits',
  },
  {
    id: '2',
    name: 'Fresh Strawberries',
    imageUrl: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400',
    price: 4.99,
    originalPrice: 5.99,
    discount: 17,
    inWishlist: true,
    rating: 4.8,
    categoryId: '1',
    category: 'Fruits',
  },
  {
    id: '3',
    name: 'Organic Spinach',
    imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400',
    price: 3.49,
    inWishlist: false,
    rating: 4.3,
    categoryId: '2',
    category: 'Vegetables',
  },
  {
    id: '4',
    name: 'Fresh Salmon Fillet',
    imageUrl: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b3a1?w=400',
    price: 12.99,
    originalPrice: 15.99,
    discount: 19,
    inWishlist: false,
    rating: 4.7,
    categoryId: '4',
    category: 'Meat',
  },
  {
    id: '5',
    name: 'Whole Milk 1L',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400',
    price: 2.49,
    inWishlist: true,
    rating: 4.6,
    categoryId: '3',
    category: 'Dairy',
  },
  {
    id: '6',
    name: 'Organic Eggs (12pk)',
    imageUrl: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=400',
    price: 5.99,
    originalPrice: 6.99,
    discount: 14,
    inWishlist: false,
    rating: 4.9,
    categoryId: '3',
    category: 'Dairy',
  },
];

export const mockActiveOrder: ActiveOrder | null = {
  id: 'order-324',
  orderNumber: '324',
  status: 'on the way',
  estimatedTime: '15 min',
};

