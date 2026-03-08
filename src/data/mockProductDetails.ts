/**
 * Mock data for Product Details
 */

export interface ProductDetails {
  productId: string;
  name: string;
  mainImage: string;
  images?: string[];
  price: number;
  originalPrice?: number;
  discount?: number;
  unit: string;
  unitId?: number | string;
  category: string;
  rating: number;
  reviewCount: number;
  description: string;
  inStock: boolean;
  stockCount?: number;
  inWishlist?: boolean;
  tags?: string[];
}

export const mockProductDetails: Record<string, ProductDetails> = {
  '1': {
    productId: '1',
    name: 'Fresh apricots',
    mainImage: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800',
    images: [
      'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800',
      'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800',
    ],
    price: 2.35,
    originalPrice: 2.99,
    discount: 21,
    unit: 'dozen',
    category: 'Fruits',
    rating: 4.5,
    reviewCount: 93,
    description:
      'Pomegranate is one of the healthiest fruits on earth. Pomegranate has many incredible health benefits for your body. It is considered a superfood due to its high nutritional value and antioxidant properties. Rich in vitamins, minerals, and fiber, pomegranates can help improve heart health, reduce inflammation, and support overall well-being.',
    inStock: true,
    stockCount: 50,
    inWishlist: false,
    tags: ['Fresh', 'Organic', 'Local'],
  },
  '2': {
    productId: '2',
    name: 'Organic Bananas',
    mainImage: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=800',
    price: 2.99,
    originalPrice: 3.49,
    discount: 15,
    unit: 'bunch',
    category: 'Fruits',
    rating: 4.5,
    reviewCount: 120,
    description:
      'Fresh organic bananas, rich in potassium and essential nutrients. Perfect for a healthy snack or smoothie ingredient.',
    inStock: true,
    stockCount: 30,
    inWishlist: false,
  },
};

