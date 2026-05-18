export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Signup: {teamId?: number} | undefined;
  ForgotPassword: {phoneNumber?: string} | undefined;
  PasswordResetOTP:
    | {
        phoneNumber: string;
        otpReference?: string;
        otp?: string;
      }
    | undefined;
  ResetPassword:
    | {
        phoneNumber: string;
        resetToken: string;
      }
    | undefined;
  OTPVerification: {
    otp?: string;
    otpReference: string;
    userId: number;
    email: string;
    phoneNumber: string;
  };
};

export type MainStackParamList = {
  Home: undefined;
  Notifications: undefined;
  Profile: undefined;
  Search: {query?: string} | undefined;
  ProductDetails: {productId: string};
  Reviews:
    | {
        productId: string;
        productName?: string;
        initialRating?: number;
      }
    | undefined;
  AddReview:
    | {
        productId: string;
        productName?: string;
      }
    | undefined;
  CategoriesList: undefined;
  AllProducts: {categoryId?: string} | undefined;
  AboutMe: undefined;
  MyAddress: undefined;
  SelectLocation:
    | {
        mode: 'add' | 'edit';
        // Optional, if editing an existing address and you want to change location
        address?: {
          id?: string;
          name?: string;
          phone?: string;
          address?: string;
          city?: string;
          country?: string;
          latitude?: number | null;
          longitude?: number | null;
          default_address?: number;
        };
      }
    | undefined;
  MyOrders: undefined;
  CreditCards:
    | {
        updatedCard?: {
          id: string;
          brand?: string;
          last4?: string;
          holder?: string;
          name?: string;
          is_default?: number | boolean;
        };
        mode?: 'add' | 'edit';
      }
    | undefined;
  AddEditCreditCard:
    | {
        mode: 'add' | 'edit';
        returnTo?: 'FinalReview' | 'CreditCards';
        card?: {
          id?: string;
          name?: string;
          holder?: string;
          brand?: string;
          last4?: string;
          card_number?: string;
          expiry_date?: string;
          is_default?: number | boolean;
        };
      }
    | undefined;
  Transactions: undefined;
  AddEditAddress:
    | {
        mode: 'add' | 'edit';
        address?: {
          id?: string;
          name?: string;
          phone?: string;
          address?: string;
          city?: string;
          country?: string;
          latitude?: number | null;
          longitude?: number | null;
          default_address?: number;
        };
        locationData?: {latitude: number; longitude: number};
      }
    | undefined;
  Checkout:
    | {
        cartItems?: Array<{
          id: string;
          name: string;
          price: number;
          quantity: number;
          image?: string;
        }>;
        subtotal?: number;
        deliveryFee?: number;
        discount?: number;
      }
    | undefined;
  FinalReview:
    | {
        cartItems?: Array<{
          id: string;
          name: string;
          price: number;
          quantity: number;
          image?: string;
        }>;
        address?: {
          id: string;
          label: string;
          details: string;
        };
        card?: {
          id: string;
          brand: string;
          last4: string;
        };
        totals?: {
          subtotal: number;
          deliveryFee: number;
          discount: number;
          total: number;
        };
        deliverySlot?: {
          id: string;
          from: string;
          to: string;
          label?: string;
        };
      }
    | undefined;
  TrackOrder:
    | {
        orderId?: string;
        status?: string;
        cartItems?: Array<{
          id: string;
          name: string;
          price: number;
          quantity: number;
          image?: string;
        }>;
        totals?: {
          subtotal: number;
          deliveryFee: number;
          discount: number;
          total: number;
        };
        address?: {
          label: string;
          details: string;
        };
        card?: {
          brand: string;
          last4: string;
        };
      }
    | undefined;
  PrivacyPolicyScreen: undefined;
  TermsConditionsScreen: undefined;
};

export type BottomTabParamList = {
  HomeTab: undefined;
  CategoriesTab: undefined;
  FavoritesTab: undefined;
  CartTab: undefined;
  ProfileTab: undefined;
};

// E-commerce navigation types (for future screens)
export type EcommerceStackParamList = {
  CategoryDetails: {categoryId: string};
  ProductDetails: {productId: string};
  OrderDetails: {orderId: string};
  Search: {query?: string};
  AllCategories: undefined;
  AllDeals: undefined;
};

