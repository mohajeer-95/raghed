import React, {useState, useMemo, useEffect, useCallback} from 'react';
import {View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Dimensions, BackHandler, Platform} from 'react-native';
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
import UnitSelector, {UnitOption} from '../components/ecommerce/UnitSelector';
import RatingStars from '../components/RatingStars';
import {mockProductDetails, ProductDetails} from '../data/mockProductDetails';
import {useProductDetails} from '../hooks/useProductDetails';
import {useToggleFavorite} from '../hooks/useFavoriteActions';
import Toast from 'react-native-toast-message';
import {ActivityIndicator} from 'react-native';
import {useCartActions} from '../hooks/useCartActions';
import {useTranslation} from 'react-i18next';
import {useCurrency} from '../hooks/useCurrency';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');
const IMAGE_HEIGHT = SCREEN_HEIGHT * 0.35; // 35% of screen height - smaller image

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
  const [showFullDescription, setShowFullDescription] = useState(false);
  const [isTextLong, setIsTextLong] = useState(false);
  const [selectedUnitId, setSelectedUnitId] = useState<number | string>(2); // Default to 1 kg
  
  // Mock units - in real app, this would come from API
  const [availableUnits] = useState<UnitOption[]>([
    {id: 1, name: '500g', value: '500g'},
    {id: 2, name: '1 kg', value: '1 kg'},
    {id: 3, name: '2 kg', value: '2 kg'},
  ]);

  // Quantity change handler
  const handleQuantityChange = (newQuantity: number) => {
    console.log('[ProductDetailsScreen] Quantity changing to', newQuantity);
    setQuantity(newQuantity);
  };

  // Fetch product details from API
  const {
    data: productData,
    isLoading: isLoadingProduct,
    error: productError,
    refetch: refetchProductDetails,
  } = useProductDetails(productId);

  // Toggle favorite mutation
  const {toggle: toggleFavorite} = useToggleFavorite();
  const {addToCart} = useCartActions();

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

  // Update selected unit when product data changes
  useEffect(() => {
    if (product.unitId) {
      setSelectedUnitId(product.unitId);
    }
  }, [product.unitId]);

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

  /**
   * Professional back navigation handler
   * - Uses goBack() to maintain proper navigation stack
   * - Falls back to Home if navigation stack is empty
   */
  const handleBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      // Fallback: navigate to Home if goBack doesn't work
      navigation.navigate('Home');
    }
  }, [navigation]);

  // Handle Android hardware back button
  useEffect(() => {
    if (Platform.OS === 'android') {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
        handleBack();
        return true; // Always prevent default behavior to use our custom handler
      });

      return () => backHandler.remove();
    }
  }, [handleBack]);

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
      const unit_id = selectedUnitId !== undefined && selectedUnitId !== null ? selectedUnitId : product.unitId;
      const payload = unit_id !== undefined ? {item_id, unit_id, quantity} : {item_id, quantity};
      await addToCart(payload);
      Toast.show({
        type: 'success',
        text1: t('common.toast.addedToCart'),
        text2: `${quantity} ${product.unit} of ${product.name}`,
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('common.toast.addToCartFailed'),
        text2: error?.message || t('common.toast.pleaseTryAgain'),
      });
    } finally {
      setAdding(false);
    }
  };

  const handleShare = () => {
    // TODO: Implement share functionality
    Toast.show({
      type: 'info',
      text1: t('common.toast.shareTitle'),
      text2: t('common.toast.shareComingSoonMessage'),
    });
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
        {/* Header with Back Button, Share, and Wishlist */}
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
          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={handleShare}
              style={styles.shareButton}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Icon name="share" size={24} color={palette.text} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleWishlistToggle}
              style={[styles.wishlistButton, styles.headerRightSpacer]}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Icon
                name={isWishlisted ? 'favorite' : 'favorite-border'}
                size={24}
                color={isWishlisted ? colors.error : palette.text}
              />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        {/* Product Image Section */}
        <View style={styles.imageSection}>
          <View style={styles.imageContainer}>
            <Image
              source={{uri: typeof product.mainImage === 'string' ? product.mainImage : ''}}
              style={styles.productImage}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* Product Info Section */}
        <View style={styles.infoSection}>
          {/* Price */}
          <Text style={styles.price}>{formatPrice(product.price)}</Text>

          {/* Product Name */}
          <Text style={styles.productName}>{product.name}</Text>

          {/* Unit Details */}
          <Text style={styles.unitDetails}>
            Unit: {product.unit} {product.unit?.toLowerCase().includes('kg') ? '(approx. 6-7 pieces)' : ''}
          </Text>

          {/* Unit Selector */}
          <UnitSelector
            units={availableUnits}
            selectedUnitId={selectedUnitId}
            onUnitSelect={setSelectedUnitId}
            label="Select Unit"
          />

          {/* Rating Section */}
          <View style={styles.ratingSection}>
            <View style={styles.ratingLine}>
              <Text style={[styles.ratingValue, {color: palette.text}]}>
                {product.rating.toFixed(1)}
              </Text>
              <RatingStars value={product.rating} size={18} />
              <Text
                style={[styles.reviewsCount, {color: palette.textSecondary}]}
                numberOfLines={1}
                ellipsizeMode="tail">
                ({product.reviewCount} Reviews)
              </Text>
              <View style={styles.ratingSpacer} />
              <TouchableOpacity
                onPress={handleOpenReviews}
                activeOpacity={0.7}
                style={styles.viewAllReviewsButton}>
                <Text style={[styles.viewAllReviews, {color: palette.primary}]}>
                  View all reviews
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <Text style={[styles.descriptionTitle, {color: palette.text}]}>Description</Text>
            <Text
              style={[styles.description, {color: palette.text}]}
              numberOfLines={showFullDescription ? undefined : 3}
              onTextLayout={(event) => {
                if (!showFullDescription) {
                  const lines = event.nativeEvent.lines || [];
                  const fullText = product.description || '';
                  const visibleTextLength = lines.reduce((sum, line) => sum + (line.text?.length || 0), 0);
                  
                  const hasMoreLines = lines.length > 3;
                  const isTruncated = visibleTextLength < fullText.length;
                  
                  setIsTextLong(hasMoreLines || isTruncated);
                }
              }}>
              {product.description}
            </Text>
            {isTextLong && (
              <TouchableOpacity
                onPress={() => setShowFullDescription(!showFullDescription)}
                activeOpacity={0.7}
                style={styles.readMoreButton}>
                <Text style={[styles.readMoreText, {color: palette.primary}]}>
                  {showFullDescription ? 'Read Less' : 'Read More'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Quantity Selector */}
          <QuantitySelector
            quantity={quantity}
            onQuantityChange={handleQuantityChange}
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
      // Match top safe-area (behind header) with header background (white in this design)
      backgroundColor: colors.white,
    },
    safeArea: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10,
      backgroundColor: colors.white,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: colors.white,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
    },
    headerTitle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
      textAlign: 'center',
      marginHorizontal: 8,
    },
    headerRight: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    headerRightSpacer: {
      marginLeft: 8,
    },
    shareButton: {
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
      backgroundColor: colors.white,
    },
    scrollContent: {
      paddingBottom: 20,
    },
    imageSection: {
      height: IMAGE_HEIGHT,
      backgroundColor: colors.white,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 60, // Add margin to push image down below header
    },
    imageContainer: {
      width: '100%',
      height: '100%',
      justifyContent: 'center',
      alignItems: 'center',
    },
    productImage: {
      width: SCREEN_WIDTH * 0.5,
      height: SCREEN_WIDTH * 0.5,
    },
    infoSection: {
      backgroundColor: colors.white,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      padding: 20,
      minHeight: SCREEN_HEIGHT * 0.65,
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
      marginBottom: 6,
    },
    unitDetails: {
      fontSize: 16,
      color: palette.textSecondary,
      marginBottom: 16,
    },
    ratingSection: {
      marginBottom: 18,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: palette.border,
    },
    ratingValue: {
      fontSize: 18,
      fontWeight: '700',
      flexShrink: 0,
    },
    ratingLine: {
      flexDirection: 'row',
      alignItems: 'center',
      width: '100%',
    },
    reviewsCount: {
      fontSize: 14,
      flexShrink: 1,
      marginLeft: 8,
    },
    ratingSpacer: {
      flex: 1,
      minWidth: 12,
    },
    viewAllReviewsButton: {
      flexShrink: 0,
      paddingVertical: 4,
      paddingHorizontal: 4,
    },
    viewAllReviews: {
      fontSize: 14,
      fontWeight: '600',
    },
    descriptionSection: {
      marginBottom: 18,
    },
    descriptionTitle: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 8,
    },
    description: {
      fontSize: 14,
      lineHeight: 22,
      marginBottom: 4,
    },
    readMoreButton: {
      marginTop: 4,
      alignSelf: 'flex-start',
    },
    readMoreText: {
      fontSize: 14,
      fontWeight: '600',
    },
    addToCartButton: {
      backgroundColor: palette.success,
      borderRadius: 16,
      paddingVertical: 18,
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

