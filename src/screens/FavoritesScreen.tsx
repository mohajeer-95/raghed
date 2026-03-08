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
import {useNavigation, CommonActions} from '@react-navigation/native';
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
import {Product} from '../data/mockEcommerceData';
import {useFavorites} from '../hooks/useFavorites';
import {useToggleFavorite} from '../hooks/useFavoriteActions';
import {HomeProductsGridSkeleton} from '../components/ecommerce/SkeletonLoader';
import colors from '../theme/colors';
import {useCartActions} from '../hooks/useCartActions';
import {useScrollPosition} from '../hooks/useScrollPosition';

// FavoritesScreen is in BottomTabNavigator, need to navigate to drawer screens
type FavoritesNavigationProp = NativeStackNavigationProp<
  MainStackParamList,
  'Home'
> & {
  getParent: () => any;
};

const FavoritesScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const navigation = useNavigation<FavoritesNavigationProp>();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);
  const flatListRef = useRef<FlatList>(null);
  const {saveScrollPosition, restoreScrollPosition} = useScrollPosition('favorites-screen');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [addingId, setAddingId] = useState<string | null>(null);

  // Restore scroll position when screen comes into focus
  useEffect(() => {
    restoreScrollPosition(flatListRef);
  }, [restoreScrollPosition]);

  // Fetch favorites from API
  const {
    data: favoriteProducts = [],
    isLoading: isLoadingFavorites,
    error: favoritesError,
    refetch: refetchFavorites,
  } = useFavorites();

  // Toggle favorite mutation
  const {toggle: toggleFavorite, isLoading: isTogglingFavorite} = useToggleFavorite();
  const {addToCart} = useCartActions();

  // Filter by search query
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) {
      return favoriteProducts;
    }
    return favoriteProducts.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [favoriteProducts, searchQuery]);

  const handleProductPress = (productId: string) => {
    // Navigate to ProductDetails screen in drawer navigator
    try {
      // @ts-ignore - navigate to drawer screen from tab navigator
      navigation.navigate('ProductDetails', {productId});
    } catch (error) {
      // Fallback: use CommonActions for nested navigation
      navigation.dispatch(
        CommonActions.navigate({
          name: 'ProductDetails',
          params: {productId},
        }),
      );
    }
  };

  const handleWishlistToggle = async (productId: string) => {
    try {
      const isCurrentlyFavorite = favoriteProducts.some(p => p.id === productId);
      await toggleFavorite(productId, isCurrentlyFavorite);
      // Refetch favorites from API after toggle
      await refetchFavorites();
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleAddToCart = async (productId: string) => {
    if (addingId) return;
    setAddingId(productId);
    try {
      // Find the product to get unit_id
      const product = favoriteProducts.find(p => p.id === productId);
      const numericId = Number(productId);
      const item_id = Number.isNaN(numericId) ? productId : numericId;
      const unit_id =
        product?.unitId !== undefined && product.unitId !== null
          ? product.unitId
          : undefined;
      const payload = unit_id !== undefined ? {item_id, unit_id, quantity: 1} : {item_id, quantity: 1};
      await addToCart(payload);
      Toast.show({type: 'success', text1: t('common.success'), text2: 'Added to cart'});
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

  const handleFilterPress = () => {
    // TODO: Open filter modal
    console.log('Filter pressed');
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetchFavorites();
    } catch (error) {
      console.error('Error refreshing favorites:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleClearAll = async () => {
    try {
      // TODO: Call API to clear all favorites
      // For now, clear local wishlist storage
      const {saveWishlistItems} = await import('../utils/wishlistStorage');
      await saveWishlistItems([]);
      // Refetch favorites from API
      await refetchFavorites();
      Toast.show({
        type: 'success',
        text1: t('favorites.cleared.title'),
        text2: t('favorites.cleared.message'),
      });
    } catch (error) {
      console.error('Error clearing favorites:', error);
      Toast.show({
        type: 'error',
        text1: t('favorites.clearFailed.title'),
        text2: t('favorites.clearFailed.message'),
      });
    }
  };

  const handleBrowseProducts = () => {
    try {
      navigation.navigate('Home' as never);
    } catch (error) {
      navigation.dispatch(CommonActions.navigate({name: 'Home' as never}));
    }
  };

  const handleRetry = () => {
    refetchFavorites();
  };

  const renderProductItem = ({item}: {item: Product}) => (
    <HomePopularDealCard
      product={item}
      onPress={handleProductPress}
      onWishlistToggle={handleWishlistToggle}
      onAddToCart={handleAddToCart}
      addingToCart={addingId === item.id}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Feather name="heart" size={72} color={palette.textSecondary} />
      </View>
      <Text style={styles.emptyTitle}>{t('favorites.empty.title')}</Text>
      <Text style={styles.emptySubtitle}>
        {t('favorites.empty.subtitle')}
      </Text>
      <TouchableOpacity
        style={styles.emptyCtaButton}
        onPress={handleBrowseProducts}
        activeOpacity={0.8}>
        <Text style={styles.emptyCtaText}>{t('favorites.empty.cta')}</Text>
        <Feather
          name={isRTL ? 'arrow-left' : 'arrow-right'}
          size={18}
          color={colors.white}
          style={styles.emptyCtaIcon}
        />
      </TouchableOpacity>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <View style={styles.errorIconContainer}>
        <Feather name="alert-circle" size={64} color={palette.error} />
      </View>
      <Text style={styles.errorTitle}>{t('favorites.error.title')}</Text>
      <Text style={styles.errorSubtitle}>
        {t('favorites.error.subtitle')}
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
        <Text style={styles.retryText}>{t('favorites.error.retry')}</Text>
      </TouchableOpacity>
    </View>
  );

  // Loading state with skeleton
  if (isLoadingFavorites && favoriteProducts.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.container}>
          <View style={[styles.header, isRTL && styles.headerRTL]}>
            <Text style={styles.headerTitle}>{t('favorites.title')}</Text>
          </View>
          <View style={styles.skeletonContainer}>
            <HomeProductsGridSkeleton />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (favoritesError && favoriteProducts.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.container}>
          <View style={[styles.header, isRTL && styles.headerRTL]}>
            <Text style={styles.headerTitle}>{t('favorites.title')}</Text>
          </View>
          {renderErrorState()}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, isRTL && styles.headerRTL]}>
          <Text style={styles.headerTitle}>{t('favorites.title')}</Text>
          {favoriteProducts.length > 0 && (
            <TouchableOpacity
              onPress={handleClearAll}
              style={styles.clearButton}
              activeOpacity={0.7}>
              <Text style={styles.clearButtonText}>{t('favorites.clearAll')}</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Search Bar */}
        {favoriteProducts.length > 0 && (
          <View style={styles.searchContainer}>
            <SearchBar
              placeholder={t('favorites.searchPlaceholder')}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onFilterPress={handleFilterPress}
              autoFocus={false}
            />
          </View>
        )}

        {/* Products List */}
        <FlatList
          ref={flatListRef}
          style={styles.list}
          data={filteredProducts}
          renderItem={renderProductItem}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={[
            styles.listContent,
            filteredProducts.length === 0 && styles.listContentEmpty,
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
      </View>
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      // Make top safe-area (above header) match the header background.
      backgroundColor: palette.surface,
    },
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    list: {
      flex: 1,
      backgroundColor: palette.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      backgroundColor: palette.surface,
    },
    headerRTL: {
      flexDirection: 'row-reverse',
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
      flex: 1,
      textAlign: 'center',
      marginHorizontal: 16,
      letterSpacing: 0.3,
    },
    clearButton: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: `${palette.error}10`,
    },
    clearButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: palette.error,
    },
    searchContainer: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      backgroundColor: palette.surface,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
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
      marginBottom: 32,
    },
    emptyCtaButton: {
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
    emptyCtaText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.white,
    },
    emptyCtaIcon: {
      marginLeft: isRTL ? 0 : 8,
      marginRight: isRTL ? 8 : 0,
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

export default FavoritesScreen;
