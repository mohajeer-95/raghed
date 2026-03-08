import React, {useState, useMemo, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp, NavigationProp} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {AppTheme} from '../theme/themes';
import {MainStackParamList} from '../types';
import colors from '../theme/colors';
import QuantitySelector from '../components/ecommerce/QuantitySelector';
import RatingSummary from '../components/RatingSummary';
import {mockProductDetails, ProductDetails} from '../data/mockProductDetails';
import {useProductDetails} from '../hooks/useProductDetails';
import {useToggleFavorite} from '../hooks/useFavoriteActions';
import Toast from 'react-native-toast-message';
import {ActivityIndicator} from 'react-native';
import {cartService} from '../services/cart';
import {useTranslation} from 'react-i18next';
import {useCurrency} from '../hooks/useCurrency';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');
const IMAGE_HEIGHT = SCREEN_HEIGHT * 0.6; // 60% of screen height

type ProductDetailsRouteProp = RouteProp<MainStackParamList, 'ProductDetails'>;

const ProductDetailsScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<ProductDetailsRouteProp>();
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);

  const {productId} = route.params;
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);

  // Fetch product details from API
  const {
    data: productData,
    isLoading: isLoadingProduct,
    error: productError,
    refetch: refetchProductDetails,
  } = useProductDetails(productId);

  // Toggle favorite mutation
  const {toggle: toggleFavorite} = useToggleFavorite();

  // Use API data if available, otherwise fallback to mock
  const product: ProductDetails = productData || mockProductDetails[productId] || {
    productId,
    name: 'Product',
    mainImage: 'https://via.placeholder.com/400',
    price: 0,
    unit: 'unit',
    category: 'Category',
    rating: 0,
    reviewCount: 0,
    description: 'Product description',
    inStock: true,
    inWishlist: false,
  };

  // Update wishlist state from product data and check wishlist storage
  useEffect(() => {
    const checkWishlist = async () => {
      try {
        const {isInWishlist} = await import('../utils/wishlistStorage');
        const inWishlist = await isInWishlist(productId);
        setIsWishlisted(inWishlist);
      } catch (error) {
        console.error('Error checking wishlist:', error);
      }
    };
    checkWishlist();
  }, [productId, productData]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleWishlistToggle = async () => {
    try {
      await toggleFavorite(productId, isWishlisted);
      setIsWishlisted(!isWishlisted);
      // Refetch product details to update wishlist status
      await refetchProductDetails();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleAddToCart = async () => {
    if (adding) return;
    setAdding(true);
    try {
      const numericId = Number(productId);
      const item_id = Number.isNaN(numericId) ? productId : numericId;
      const unit_id =
        product.unitId !== undefined && product.unitId !== null ? product.unitId : undefined;
      const payload = unit_id !== undefined ? {item_id, unit_id, quantity} : {item_id, quantity};
      await cartService.addToCart(payload);
      Toast.show({
        type: 'success',
        text1: 'Added to cart',
        text2: `${quantity} ${product.unit} of ${product.name}`,
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Add to cart failed',
        text2: error?.message || 'Please try again',
      });
    } finally {
      setAdding(false);
    }
  };

  const formatPrice = (price: number) => {
    return formatFromSar(price);
  };

  const handleOpenReviews = () => {
    navigation.navigate('Reviews', {
      productId: String(productId),
      productName: product.name,
      initialRating: product.rating,
    });
  };

  // Show loading state
  if (isLoadingProduct) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Icon name="arrow-back" size={24} color={palette.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('common.loading')}</Text>
          <View style={styles.wishlistButton} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={palette.primary} />
          <Text style={styles.loadingText}>Loading product details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Show error state
  if (productError) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Icon name="arrow-back" size={24} color={palette.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t('common.error')}</Text>
          <View style={styles.wishlistButton} />
        </View>
        <View style={styles.loadingContainer}>
          <Icon name="error-outline" size={64} color={palette.textSecondary} />
          <Text style={styles.errorText}>{t('product.errorTitle', 'Failed to load product')}</Text>
          <Text style={styles.errorSubtext}>
            {productError.message || t('product.errorSubtitle', 'Please try again later')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header with Back Button */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Icon name="arrow-back" size={24} color={palette.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {product.name}
          </Text>
          <TouchableOpacity
            onPress={handleWishlistToggle}
            style={styles.wishlistButton}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Icon
              name={isWishlisted ? 'favorite' : 'favorite-border'}
              size={24}
              color={isWishlisted ? colors.error : palette.text}
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        {/* Product Image Section (Top 60%) */}
        <View style={styles.imageSection}>
          <View style={styles.imageContainer}>
            <View style={styles.imageBackdrop} />
            <Image
              source={{uri: product.mainImage}}
              style={styles.productImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Product Info Section (Bottom 40%) */}
        <View style={styles.infoSection}>
          {/* Price */}
          <Text style={styles.price}>{formatPrice(product.price)}</Text>

          {/* Product Name */}
          <Text style={styles.productName}>{product.name}</Text>

          {/* Unit */}
          <Text style={styles.unit}>{product.unit}</Text>

          {/* Rating Summary */}
          <View style={styles.ratingSection}>
            <RatingSummary
              rating={product.rating}
              count={product.reviewCount}
              onPress={handleOpenReviews}
            />
          </View>

          {/* Description */}
          <Text style={styles.description} numberOfLines={4}>
            {product.description}
          </Text>
          <TouchableOpacity>
            <Text style={styles.moreText}>more</Text>
          </TouchableOpacity>

          {/* Quantity Selector */}
          <QuantitySelector
            quantity={quantity}
            onQuantityChange={setQuantity}
            min={1}
            max={product.stockCount || 99}
          />

          {/* Add to Cart Button */}
          <TouchableOpacity
            style={[styles.addToCartButton, adding && {opacity: 0.7}]}
            onPress={handleAddToCart}
            activeOpacity={0.8}
            disabled={adding}>
            <Text style={styles.addToCartText}>{adding ? 'Adding…' : 'Add to Cart'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    safeArea: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    headerTitle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
      textAlign: 'center',
      marginHorizontal: 16,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    },
    loadingText: {
      marginTop: 16,
      fontSize: 16,
      color: palette.textSecondary,
    },
    errorText: {
      marginTop: 16,
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
    errorSubtext: {
      marginTop: 8,
      fontSize: 14,
      color: palette.textSecondary,
      textAlign: 'center',
    },
    backButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.overlayWhite,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    wishlistButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.overlayWhite,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 20,
    },
    imageSection: {
      height: IMAGE_HEIGHT,
      backgroundColor: palette.surface,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    imageContainer: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    imageBackdrop: {
      position: 'absolute',
      width: SCREEN_WIDTH * 1.2,
      height: SCREEN_WIDTH * 1.2,
      borderRadius: SCREEN_WIDTH * 0.6,
      backgroundColor: theme.name === 'dark' ? 'rgba(255, 218, 185, 0.1)' : 'rgba(255, 218, 185, 0.3)',
      top: '50%',
      left: '50%',
      transform: [{translateX: -SCREEN_WIDTH * 0.6}, {translateY: -SCREEN_WIDTH * 0.6}],
    },
    productImage: {
      width: SCREEN_WIDTH * 0.7,
      height: SCREEN_WIDTH * 0.7,
      zIndex: 1,
    },
    infoSection: {
      backgroundColor: theme.name === 'dark' ? palette.surface : colors.backgroundGray,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      minHeight: SCREEN_HEIGHT * 0.4,
    },
    price: {
      fontSize: 32,
      fontWeight: '700',
      color: palette.success,
      marginBottom: 8,
    },
    productName: {
      fontSize: 24,
      fontWeight: '700',
      color: palette.text,
      marginBottom: 4,
    },
    unit: {
      fontSize: 14,
      color: palette.textSecondary,
      marginBottom: 12,
    },
    ratingSection: {
      marginBottom: 16,
    },
    description: {
      fontSize: 14,
      lineHeight: 20,
      color: palette.text,
      marginBottom: 4,
    },
    moreText: {
      fontSize: 14,
      color: palette.primary,
      fontWeight: '600',
      marginBottom: 16,
    },
    addToCartButton: {
      backgroundColor: palette.success,
      borderRadius: 12,
      paddingVertical: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 8,
      shadowColor: palette.success,
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 6,
    },
    addToCartText: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.white,
    },
  });
};

export default ProductDetailsScreen;

