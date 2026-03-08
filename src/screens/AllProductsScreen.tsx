import React, {useMemo, useState, useRef, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import {useTranslation} from 'react-i18next';
import Toast from 'react-native-toast-message';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {AppTheme} from '../theme/themes';
import {MainStackParamList} from '../types';
import HomePopularDealCard from '../components/ecommerce/HomePopularDealCard';
import SearchBar from '../components/ecommerce/SearchBar';
import {mockProducts, mockCategories} from '../data/mockEcommerceData';
import {useFavorites} from '../hooks/useFavorites';
import {useToggleFavorite} from '../hooks/useFavoriteActions';
import {usePopularDeals} from '../hooks/usePopularDeals';
import {useCartActions} from '../hooks/useCartActions';
import {HomeProductsGridSkeleton} from '../components/ecommerce/SkeletonLoader';
import colors from '../theme/colors';
import {useScrollPosition} from '../hooks/useScrollPosition';

type AllProductsNavigationProp = NativeStackNavigationProp<
  MainStackParamList,
  'AllProducts'
>;

type AllProductsRouteProp = RouteProp<MainStackParamList, 'AllProducts'>;

const AllProductsScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const navigation = useNavigation<AllProductsNavigationProp>();
  const route = useRoute<AllProductsRouteProp>();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);
  const flatListRef = useRef<FlatList>(null);
  const {saveScrollPosition, restoreScrollPosition} = useScrollPosition('all-products-screen');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-low' | 'price-high' | 'rating'>(
    'popular',
  );
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [addingId, setAddingId] = useState<string | null>(null);

  // Restore scroll position when screen comes into focus
  useEffect(() => {
    restoreScrollPosition(flatListRef);
  }, [restoreScrollPosition]);

  // Get category filter from route params if exists
  const categoryId = route.params?.categoryId;

  // Use Popular Deals API if no category filter, otherwise use mock data
  const {
    data: popularDeals = [],
    isLoading: isLoadingDeals,
    error: dealsError,
    refetch: refetchDeals,
  } = usePopularDeals();

  // Get category name for display
  const category = useMemo(() => {
    if (categoryId) {
      return mockCategories.find(c => c.id === categoryId);
    }
    return null;
  }, [categoryId]);

  // Determine which products to use
  const allProducts = useMemo(() => {
    if (categoryId) {
      // Use mock products for category filtering
      return mockProducts.filter(p => p.categoryId === categoryId);
    }
    // Use popular deals from API
    return popularDeals;
  }, [categoryId, popularDeals]);

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...allProducts];

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        break;
      case 'popular':
      default:
        // Keep original order
        break;
    }

    return filtered;
  }, [allProducts, searchQuery, sortBy]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleProductPress = (productId: string) => {
    navigation.navigate('ProductDetails', {productId});
  };

  // Toggle favorite mutation
  const {toggle: toggleFavorite} = useToggleFavorite();
  
  // Fetch favorites to check favorite status
  const {data: favoriteProducts = []} = useFavorites();

  const handleWishlistToggle = async (productId: string) => {
    try {
      const isCurrentlyFavorite = favoriteProducts.some(p => p.id === productId);
      await toggleFavorite(productId, isCurrentlyFavorite);
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleFilterPress = () => {
    // TODO: Open filter modal
    console.log('Filter pressed');
  };

  const handleSortPress = () => {
    // Cycle through sort options
    const sortOptions: Array<'popular' | 'price-low' | 'price-high' | 'rating'> = [
      'popular',
      'price-low',
      'price-high',
      'rating',
    ];
    const currentIndex = sortOptions.indexOf(sortBy);
    const nextIndex = (currentIndex + 1) % sortOptions.length;
    setSortBy(sortOptions[nextIndex]);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      if (!categoryId) {
        await refetchDeals();
      }
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleRetry = () => {
    refetchDeals();
  };

  const getQuantity = (productId: string) => quantities[productId] ?? 1;

  const changeQuantity = (productId: string, delta: number) => {
    setQuantities(prev => {
      const current = prev[productId] ?? 1;
      const next = Math.max(1, current + delta);
      return {...prev, [productId]: next};
    });
  };

  const {addToCart} = useCartActions();

  const handleAddToCart = async (productId: string) => {
    const quantity = getQuantity(productId);
    setAddingId(productId);
    try {
      // Find the product to get unit_id
      const product = allProducts.find(p => p.id === productId);
      const numericId = Number(productId);
      const item_id = Number.isNaN(numericId) ? productId : numericId;
      const unit_id =
        product?.unitId !== undefined && product.unitId !== null
          ? product.unitId
          : undefined;
      const payload = unit_id !== undefined ? {item_id, unit_id, quantity} : {item_id, quantity};
      await addToCart(payload);
      Toast.show({
        type: 'success',
        text1: t('common.success'),
        text2: `${quantity} × ${productId}`,
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('common.error'),
        text2: error?.message || t('auth.errors.unknownError'),
      });
    } finally {
      setAddingId(null);
    }
  };

  const renderProductItem = ({item}: {item: typeof allProducts[0]}) => {
    // Check if product is in favorites
    const isFavorite = favoriteProducts.some(fav => fav.id === item.id);
    const productWithFavorite = {...item, inWishlist: isFavorite};

    return (
      <HomePopularDealCard
        product={productWithFavorite}
        onPress={handleProductPress}
        onWishlistToggle={handleWishlistToggle}
        onAddToCart={() => handleAddToCart(item.id)}
        addingToCart={addingId === item.id}
      />
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Feather name="shopping-bag" size={72} color={palette.textSecondary} />
      </View>
      <Text style={styles.emptyTitle}>
        {categoryId ? t('home.empty.products') : t('popularDeals.empty.title')}
      </Text>
      <Text style={styles.emptySubtitle}>
        {categoryId
          ? t('home.empty.products')
          : t('popularDeals.empty.subtitle')}
      </Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <View style={styles.errorIconContainer}>
        <Feather name="alert-circle" size={64} color={palette.error} />
      </View>
      <Text style={styles.errorTitle}>{t('popularDeals.error.title')}</Text>
      <Text style={styles.errorSubtitle}>
        {t('popularDeals.error.subtitle')}
      </Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={handleRetry}
        activeOpacity={0.8}>
        <Feather
          name="refresh-cw"
          size={18}
          color={colors.white}
          style={[styles.retryIcon, isRTL && styles.retryIconRTL]}
        />
        <Text style={styles.retryText}>{t('popularDeals.error.retry')}</Text>
      </TouchableOpacity>
    </View>
  );

  const getSortLabel = () => {
    switch (sortBy) {
      case 'price-low':
        return t('popularDeals.sort.priceLow');
      case 'price-high':
        return t('popularDeals.sort.priceHigh');
      case 'rating':
        return t('popularDeals.sort.rating');
      case 'popular':
      default:
        return t('popularDeals.sort.popular');
    }
  };

  const screenTitle = category ? category.name : t('popularDeals.title');

  // Loading state
  if (isLoadingDeals && !categoryId && allProducts.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={[styles.header, isRTL && styles.headerRTL]}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Icon
              name={isRTL ? 'arrow-forward' : 'arrow-back'}
              size={24}
              color={palette.text}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{screenTitle}</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.skeletonContainer}>
          <HomeProductsGridSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (dealsError && !categoryId && allProducts.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={[styles.header, isRTL && styles.headerRTL]}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Icon
              name={isRTL ? 'arrow-forward' : 'arrow-back'}
              size={24}
              color={palette.text}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{screenTitle}</Text>
          <View style={styles.headerRight} />
        </View>
        {renderErrorState()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={[styles.header, isRTL && styles.headerRTL]}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon
            name={isRTL ? 'arrow-forward' : 'arrow-back'}
            size={24}
            color={palette.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{screenTitle}</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <SearchBar
          placeholder={t('popularDeals.searchPlaceholder')}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFilterPress={handleFilterPress}
          autoFocus={false}
        />
      </View>

      {/* Sort Bar */}
      <View style={[styles.sortBar, isRTL && styles.sortBarRTL]}>
        <Text style={styles.resultsText}>
          {t('popularDeals.productsCount', {count: filteredAndSortedProducts.length})}
        </Text>
        <TouchableOpacity
          style={[styles.sortButton, isRTL && styles.sortButtonRTL]}
          onPress={handleSortPress}
          activeOpacity={0.7}>
          <Icon name="sort" size={20} color={palette.primary} />
          <Text style={styles.sortText}>{getSortLabel()}</Text>
          <Icon
            name={isRTL ? 'arrow-drop-up' : 'arrow-drop-down'}
            size={20}
            color={palette.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Products List */}
      <FlatList
        ref={flatListRef}
        style={styles.list}
        data={filteredAndSortedProducts}
        renderItem={renderProductItem}
        keyExtractor={item => item.id}
        numColumns={2}
        contentContainerStyle={[
          styles.listContent,
          filteredAndSortedProducts.length === 0 && styles.listContentEmpty,
        ]}
        columnWrapperStyle={styles.listRow}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        onScroll={saveScrollPosition}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={palette.primary}
            colors={[palette.primary]}
          />
        }
      />
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      flex: 1,
      // Match top safe-area (above header) with header background
      backgroundColor: palette.surface,
    },
    list: {
      flex: 1,
      backgroundColor: palette.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      backgroundColor: palette.surface,
      shadowColor: colors.shadowDark,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    headerRTL: {
      flexDirection: 'row-reverse',
    },
    backButton: {
      padding: 4,
    },
    headerTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: palette.text,
      flex: 1,
      textAlign: 'center',
      marginHorizontal: 16,
    },
    headerRight: {
      width: 32,
    },
    searchContainer: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: palette.surface,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
    },
    sortBar: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 14,
      backgroundColor: palette.surface,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
    },
    sortBarRTL: {
      flexDirection: 'row-reverse',
    },
    resultsText: {
      fontSize: 14,
      color: palette.textSecondary,
      fontWeight: '500',
    },
    sortButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: `${palette.primary}10`,
    },
    sortButtonRTL: {
      flexDirection: 'row-reverse',
    },
    sortText: {
      fontSize: 14,
      fontWeight: '600',
      color: palette.primary,
    },
    listContent: {
      padding: 16,
      paddingBottom: 24,
    },
    listContentEmpty: {
      flexGrow: 1,
    },
    listRow: {
      justifyContent: 'space-between',
    },
    skeletonContainer: {
      flex: 1,
      padding: 16,
      backgroundColor: palette.background,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
      minHeight: 400,
    },
    emptyIconContainer: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: `${palette.primary}10`,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 24,
    },
    emptyTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: palette.text,
      marginBottom: 12,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontSize: 15,
      color: palette.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 40,
      lineHeight: 22,
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
      minHeight: 400,
    },
    errorIconContainer: {
      width: 120,
      height: 120,
      borderRadius: 60,
      backgroundColor: `${palette.error}10`,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 24,
    },
    errorTitle: {
      fontSize: 22,
      fontWeight: '700',
      color: palette.text,
      marginBottom: 12,
      textAlign: 'center',
    },
    errorSubtitle: {
      fontSize: 15,
      color: palette.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 40,
      lineHeight: 22,
      marginBottom: 32,
    },
    retryButton: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      backgroundColor: palette.primary,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 12,
      shadowColor: colors.shadowDark,
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    retryIcon: {
      marginLeft: isRTL ? 0 : 8,
      marginRight: isRTL ? 8 : 0,
    },
    retryIconRTL: {
      transform: [{scaleX: -1}],
    },
    retryText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.white,
    },
  });
};

export default AllProductsScreen;
