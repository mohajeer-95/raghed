import React, {useMemo, useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../context/LanguageContext';
import {useTheme} from '../context/ThemeContext';
import {AppTheme} from '../theme/themes';
import {MainStackParamList} from '../types';
import SearchBar from '../components/ecommerce/SearchBar';
import BannerCarousel from '../components/ecommerce/BannerCarousel';
import HomeCategoryCard, {HOME_CATEGORY_CARD} from '../components/ecommerce/HomeCategoryCard';
import ProductCard from '../components/ecommerce/ProductCard';
import HomePopularDealCard from '../components/ecommerce/HomePopularDealCard';
import IncomingOrderBar from '../components/ecommerce/IncomingOrderBar';
import DeliveryAddressPill from '../components/address/DeliveryAddressPill';
import {
  BannerSkeleton,
  HomeCategoriesListSkeleton,
  HomeProductsGridSkeleton,
} from '../components/ecommerce/SkeletonLoader';
import {
  mockBanners,
  Banner,
} from '../data/mockEcommerceData';
import {useActiveOrder} from '../hooks/useActiveOrder';
import {usePopularDeals} from '../hooks/usePopularDeals';
import {useCategories} from '../hooks/useCategories';
import {useBanners} from '../hooks/useBanners';
import {useToggleFavorite} from '../hooks/useFavoriteActions';
import {useFavorites} from '../hooks/useFavorites';
import {useCartActions} from '../hooks/useCartActions';
import Toast from 'react-native-toast-message';

type MainScreenNavigationProp = NativeStackNavigationProp<
  MainStackParamList,
  'Home'
>;

const MainScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const palette = theme.colors;
  const navigation = useNavigation<MainScreenNavigationProp>();
  const [refreshing, setRefreshing] = useState(false);
  const [addingDealId, setAddingDealId] = useState<string | null>(null);

  const {
    data: activeOrder = null,
    refetch: refetchActiveOrder,
  } = useActiveOrder();
  
  // Fetch popular deals from API
  const {
    data: popularDeals = [],
    isLoading: isLoadingDeals,
    isError: isErrorDeals,
    refetch: refetchDeals,
  } = usePopularDeals();

  // Fetch favorites to check favorite status
  const {
    data: favoriteProducts = [],
    refetch: refetchFavorites,
  } = useFavorites();

  // Fetch categories from API
  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    isError: isErrorCategories,
    refetch: refetchCategories,
  } = useCategories();

  // Fetch banners from API
  const {
    data: banners = [],
    isLoading: isLoadingBanners,
    isError: isErrorBanners,
    refetch: refetchBanners,
  } = useBanners();

  // Toggle favorite mutation
  const {toggle: toggleFavorite} = useToggleFavorite();

  // Memoized styles
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  // Memoized handlers
  const handleSearchPress = useCallback(() => {
    // @ts-ignore
    navigation.navigate('Search');
  }, [navigation]);

  const handleFilterPress = useCallback(() => {
    // TODO: Open filter modal
    console.log('Filter pressed');
  }, []);

  const handleBannerPress = useCallback(
    (bannerId: string) => {
    // Find the banner to get its action type and target
      const banner =
        banners.find(b => b.id === bannerId) ||
        mockBanners.find(b => b.id === bannerId);
    
    if (!banner || !banner.actionType || !banner.actionTarget) {
      console.log('Banner has no action configured');
      return;
    }

    // Handle different action types
    switch (banner.actionType) {
      case 'category':
        navigation.navigate('AllProducts', {categoryId: banner.actionTarget});
        break;
      
      case 'product':
        navigation.navigate('ProductDetails', {productId: banner.actionTarget});
        break;
      
      case 'url':
        console.log('Open URL:', banner.actionTarget);
        break;
      
      default:
        console.log('Unknown banner action type:', banner.actionType);
    }
    },
    [banners, navigation],
  );

  const handleCategoryPress = useCallback(
    (categoryId: string) => {
    navigation.navigate('AllProducts', {categoryId});
    },
    [navigation],
  );

  const handleCategorySeeAll = useCallback(() => {
    navigation.navigate('CategoriesList');
  }, [navigation]);

  const handleProductPress = useCallback(
    (productId: string) => {
    navigation.navigate('ProductDetails', {productId});
    },
    [navigation],
  );

  const handleWishlistToggle = useCallback(
    async (productId: string) => {
    try {
      // Check if product is actually in favorites list
      const isCurrentlyFavorite = favoriteProducts.some(p => p.id === productId);
      await toggleFavorite(productId, isCurrentlyFavorite);
      // Refetch popular deals and favorites to update wishlist status
      await Promise.all([refetchDeals(), refetchFavorites()]);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
    },
    [favoriteProducts, toggleFavorite, refetchDeals, refetchFavorites],
  );

  const {addToCart} = useCartActions();

  const handleAddPopularDealToCart = useCallback(
    async (productId: string) => {
      if (addingDealId) return;
      setAddingDealId(productId);
      try {
        // Find the product to get unit_id
        const product = popularDeals.find(p => p.id === productId);
        const numericId = Number(productId);
        const item_id = Number.isNaN(numericId) ? productId : numericId;
        const unit_id =
          product?.unitId !== undefined && product.unitId !== null
            ? product.unitId
            : undefined;
        const payload = unit_id !== undefined ? {item_id, unit_id, quantity: 1} : {item_id, quantity: 1};
        await addToCart(payload);
        Toast.show({type: 'success', text1: 'Added to cart'});
      } catch (error: any) {
        Toast.show({
          type: 'error',
          text1: 'Add to cart failed',
          text2: error?.message || 'Please try again',
        });
      } finally {
        setAddingDealId(null);
      }
    },
    [addingDealId, popularDeals, addToCart],
  );

  const handleOrderPress = useCallback(
    (orderId: string) => {
      // Navigate to tracking screen (uses numeric-ish order id when available)
      try {
        navigation.navigate('TrackOrder', {orderId: String(orderId)});
      } catch (e) {
    console.log('Order pressed:', orderId);
      }
    },
    [navigation],
  );

  const handlePopularDealsSeeAll = useCallback(() => {
    navigation.navigate('AllProducts');
  }, [navigation]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Refetch popular deals, categories, and banners
      await Promise.all([refetchDeals(), refetchCategories(), refetchBanners(), refetchActiveOrder()]);
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  }, [refetchDeals, refetchCategories, refetchBanners, refetchActiveOrder]);

  // Memoized render functions
  const renderCategoryItem = useCallback(
    ({item}: {item: typeof categories[0]}) => (
      <HomeCategoryCard category={item} onPress={handleCategoryPress} />
    ),
    [handleCategoryPress],
  );

  const renderProductItem = useCallback(
    ({item}: {item: typeof popularDeals[0]}) => {
      // Check if product is in favorites
      const isFavorite = favoriteProducts.some(fav => fav.id === item.id);
      const productWithFavorite = {...item, inWishlist: isFavorite};

      return (
    <ProductCard
          product={productWithFavorite}
      onPress={handleProductPress}
      onWishlistToggle={handleWishlistToggle}
    />
      );
    },
    [favoriteProducts, handleProductPress, handleWishlistToggle],
  );

  const renderSectionHeader = useCallback(
    (
      titleKey: string,
    onSeeAll?: () => void,
    showSeeAll: boolean = true,
  ) => (
      <View style={[styles.sectionHeader, isRTL && styles.sectionHeaderRTL]}>
        <Text style={styles.sectionTitle}>{t(titleKey)}</Text>
      {showSeeAll && onSeeAll && (
        <TouchableOpacity
          onPress={onSeeAll}
            style={[styles.seeAllButton, isRTL && styles.seeAllButtonRTL]}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Text style={styles.seeAllText}>{t('home.seeAll')}</Text>
            <Icon
              name={isRTL ? 'chevron-left' : 'chevron-right'}
              size={20}
              color={palette.primary}
            />
        </TouchableOpacity>
      )}
    </View>
    ),
    [t, isRTL, styles, palette.primary],
  );

  // FlatList optimizations
  const categoryKeyExtractor = useCallback((item: typeof categories[0]) => item.id, []);
  const productKeyExtractor = useCallback((item: typeof popularDeals[0]) => item.id, []);

  const getCategoryItemLayout = useCallback(
    (_: any, index: number) => ({
      length: HOME_CATEGORY_CARD.CARD_WIDTH + HOME_CATEGORY_CARD.ITEM_SPACING,
      offset: (HOME_CATEGORY_CARD.CARD_WIDTH + HOME_CATEGORY_CARD.ITEM_SPACING) * index,
      index,
    }),
    [],
  );

  // Determine which banners to show
  const displayBanners = useMemo(() => {
    if (banners.length > 0) return banners;
    if (mockBanners.length > 0) return mockBanners;
    return [];
  }, [banners]);

  // Check if there are any errors
  const hasError = isErrorBanners || isErrorCategories || isErrorDeals;
  const isLoading = isLoadingBanners || isLoadingCategories || isLoadingDeals;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Header (matches provided UI reference) */}
        <View style={styles.homeHeader}>
          <View style={[styles.topRow, isRTL && styles.topRowRTL]}>
            <View style={[styles.brandRow, isRTL && styles.brandRowRTL]}>
              <Icon name="eco" size={26} color={palette.primary} />
              <Text style={[styles.brandText, {color: palette.primary}]}>
                {t('home.brandName')}
              </Text>
            </View>

            <DeliveryAddressPill
              onPress={() => navigation.navigate('MyAddress')}
              title={t('deliveryAddressPill.title')}
              emptyText={t('deliveryAddressPill.emptyText')}
            />
          </View>

          <SearchBar
            placeholder={t('home.searchPlaceholder')}
            onPress={handleSearchPress}
            onFilterPress={handleFilterPress}
            editable={false}
            containerStyle={styles.searchContainerOverride}
            searchBarStyle={[
              styles.searchBarOverride,
              {
                backgroundColor: theme.name === 'dark' ? palette.card : '#F3F5F7',
                borderColor: theme.name === 'dark' ? palette.border : '#E6E8EC',
              },
            ]}
          />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }>
        {/* Promo Banner Carousel */}
        {isLoadingBanners ? (
          <BannerSkeleton />
        ) : displayBanners.length > 0 ? (
          <BannerCarousel banners={displayBanners} onBannerPress={handleBannerPress} />
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{t('home.empty.banners')}</Text>
          </View>
        )}

        {/* Incoming Order Bar (if exists) */}
        {activeOrder && (
          <IncomingOrderBar order={activeOrder} onPress={handleOrderPress} />
        )}

        {/* Categories Section */}
        <View style={styles.section}>
          {renderSectionHeader('home.categories', handleCategorySeeAll)}
          {isLoadingCategories ? (
            <HomeCategoriesListSkeleton />
          ) : categories.length > 0 ? (
            <FlatList
              data={categories}
              renderItem={renderCategoryItem}
              keyExtractor={categoryKeyExtractor}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[
                styles.categoriesList,
                isRTL && styles.categoriesListRTL,
              ]}
              getItemLayout={getCategoryItemLayout}
              removeClippedSubviews
              initialNumToRender={5}
              maxToRenderPerBatch={5}
              windowSize={5}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>{t('home.empty.categories')}</Text>
            </View>
          )}
        </View>

        {/* Popular Deals Section */}
        <View style={styles.section}>
          {renderSectionHeader('home.popularDeals', handlePopularDealsSeeAll)}
          {isLoadingDeals ? (
            <HomeProductsGridSkeleton />
          ) : popularDeals.length > 0 ? (
            <View style={styles.productsGrid}>
              {popularDeals.map(product => {
                // Check if product is in favorites
                const isFavorite = favoriteProducts.some(fav => fav.id === product.id);
                const productWithFavorite = {...product, inWishlist: isFavorite};

                return (
                  <HomePopularDealCard
                  key={product.id}
                    product={productWithFavorite}
                  onPress={handleProductPress}
                  onWishlistToggle={handleWishlistToggle}
                    onAddToCart={handleAddPopularDealToCart}
                    addingToCart={addingDealId === product.id}
                />
                );
              })}
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>{t('home.empty.products')}</Text>
            </View>
          )}
        </View>

        {/* Error State */}
        {hasError && !isLoading && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>{t('home.errorTitle')}</Text>
            <Text style={styles.errorSubtitle}>{t('home.errorSubtitle')}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={handleRefresh}
              activeOpacity={0.7}>
              <Text style={styles.retryButtonText}>{t('home.retry')}</Text>
            </TouchableOpacity>
          </View>
        )}

          {/* Bottom Spacer */}
          <View style={styles.bottomSpacer} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: palette.surface,
    },
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    homeHeader: {
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 6,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      backgroundColor: palette.surface,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    topRowRTL: {
      flexDirection: 'row-reverse',
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    brandRowRTL: {
      flexDirection: 'row-reverse',
    },
    brandText: {
      fontSize: 24,
      fontWeight: '800',
    },
    searchContainerOverride: {
      paddingHorizontal: 0,
      paddingTop: 10,
      paddingBottom: 8,
    },
    searchBarOverride: {
      borderRadius: 7,
      paddingHorizontal: 14,
      paddingVertical: 10,
      shadowOpacity: 0,
      elevation: 0,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 20,
    },
    section: {
      marginBottom: 24,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      marginBottom: 16,
    },
    sectionHeaderRTL: {
      flexDirection: 'row-reverse',
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
      textAlign: isRTL ? 'right' : 'left',
    },
    seeAllButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    seeAllButtonRTL: {
      flexDirection: 'row-reverse',
    },
    seeAllText: {
      fontSize: 14,
      fontWeight: '600',
      color: palette.primary,
    },
    categoriesList: {
      paddingHorizontal: 16,
      paddingRight: isRTL ? 16 : 4,
      paddingLeft: isRTL ? 4 : 16,
    },
    categoriesListRTL: {
      // Already handled above
    },
    productsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 16,
      justifyContent: 'space-between',
    },
    bottomSpacer: {
      height: 20,
    },
    emptyContainer: {
      padding: 20,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 100,
    },
    emptyText: {
      fontSize: 14,
      color: palette.textSecondary,
      textAlign: 'center',
    },
    errorContainer: {
      padding: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginHorizontal: 16,
      marginVertical: 20,
      backgroundColor: palette.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: palette.border,
    },
    errorTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: palette.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    errorSubtitle: {
      fontSize: 14,
      color: palette.textSecondary,
      textAlign: 'center',
      marginBottom: 16,
    },
    retryButton: {
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 10,
      backgroundColor: palette.primary,
    },
    retryButtonText: {
      color: palette.surface || '#FFFFFF',
      fontWeight: '600',
      fontSize: 14,
    },
  });
};

export default MainScreen;
