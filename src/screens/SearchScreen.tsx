import React, {useState, useEffect, useMemo, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../context/ThemeContext';
import {AppTheme} from '../theme/themes';
import SearchBar from '../components/ecommerce/SearchBar';
import ProductSearchCard, {
  ProductSearchResult,
} from '../components/ecommerce/ProductSearchCard';
import {useProductSearch} from '../hooks/useProductSearch';
import {useToggleFavorite} from '../hooks/useFavoriteActions';
import {useFavorites} from '../hooks/useFavorites';
import {
  getRecentSearches,
  saveRecentSearch,
  removeRecentSearch,
  clearRecentSearches,
} from '../utils/searchStorage';
import {MainStackParamList} from '../types';
import Toast from 'react-native-toast-message';
import {useTranslation} from 'react-i18next';
import {useScrollPosition} from '../hooks/useScrollPosition';

type SearchScreenRouteProp = RouteProp<MainStackParamList, 'Search'>;

const SearchScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<SearchScreenRouteProp>();
  const {t} = useTranslation();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const flatListRef = useRef<FlatList>(null);
  const {saveScrollPosition, restoreScrollPosition} = useScrollPosition('search-screen');

  const initialQuery = route.params?.query || '';

  // Restore scroll position when screen comes into focus
  useEffect(() => {
    restoreScrollPosition(flatListRef);
  }, [restoreScrollPosition]);
  const {query, setQuery, results, loading, error} = useProductSearch({
    debounceMs: 300,
    minQueryLength: 1,
  });

  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isLoadingRecent, setIsLoadingRecent] = useState(true);

  // Load recent searches on mount
  useEffect(() => {
    loadRecentSearches();
  }, []);

  // Set initial query if provided
  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  // Save search when results are found
  useEffect(() => {
    if (query.trim() && results.length > 0) {
      saveRecentSearch(query);
      loadRecentSearches(); // Refresh recent searches
    }
  }, [results, query]);

  // Show error toast
  useEffect(() => {
    if (error) {
      Toast.show({
        type: 'error',
        text1: t('common.toast.searchErrorTitle'),
        text2: error,
      });
    }
  }, [error, t]);

  const loadRecentSearches = async () => {
    setIsLoadingRecent(true);
    const searches = await getRecentSearches();
    setRecentSearches(searches);
    setIsLoadingRecent(false);
  };

  const handleRecentSearchPress = (searchTerm: string) => {
    setQuery(searchTerm);
  };

  const handleRemoveRecentSearch = async (searchTerm: string) => {
    await removeRecentSearch(searchTerm);
    loadRecentSearches();
  };

  const handleClearRecentSearches = async () => {
    await clearRecentSearches();
    setRecentSearches([]);
  };

  const handleProductPress = (productId: string) => {
    navigation.navigate('ProductDetails', {productId});
  };

  const handleWishlistToggle = async (productId: string) => {
    try {
      // Check if product is actually in favorites list
      const isCurrentlyFavorite = favoriteProducts.some(p => p.id === productId);
      await toggleFavorite(productId, isCurrentlyFavorite);
      // Optionally refetch search results to update wishlist status
      // Note: You might want to update local state instead
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleFilterPress = () => {
    // TODO: Open filter modal
    console.log('Open filters');
  };

  const renderProductItem = ({item}: {item: ProductSearchResult}) => (
    <ProductSearchCard
      product={item}
      searchQuery={query}
      onPress={handleProductPress}
      onWishlistToggle={handleWishlistToggle}
    />
  );

  const renderRecentSearchItem = ({item}: {item: string}) => (
    <TouchableOpacity
      style={styles.recentSearchItem}
      onPress={() => handleRecentSearchPress(item)}
      activeOpacity={0.7}>
      <Icon name="history" size={20} color={palette.textSecondary} />
      <Text style={styles.recentSearchText}>{item}</Text>
      <TouchableOpacity
        onPress={() => handleRemoveRecentSearch(item)}
        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
        <Icon name="close" size={18} color={palette.textSecondary} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmptyState = () => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={palette.primary} />
          <Text style={styles.emptyText}>{t('search.loading')}</Text>
        </View>
      );
    }

    if (query.trim()) {
      return (
        <View style={styles.emptyContainer}>
          <Icon name="search-off" size={64} color={palette.textSecondary} />
          <Text style={styles.emptyTitle}>{t('search.empty.title')}</Text>
          <Text style={styles.emptySubtitle}>
            {t('search.empty.subtitle')}
          </Text>
        </View>
      );
    }

    // Show recent searches when no query
    if (isLoadingRecent) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={palette.primary} />
        </View>
      );
    }

    if (recentSearches.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Icon name="search" size={64} color={palette.textSecondary} />
          <Text style={styles.emptyTitle}>{t('search.start.title')}</Text>
          <Text style={styles.emptySubtitle}>
            {t('search.start.subtitle')}
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.recentSearchesContainer}>
        <View style={styles.recentSearchesHeader}>
          <Text style={styles.recentSearchesTitle}>{t('search.recentTitle')}</Text>
          {recentSearches.length > 0 && (
            <TouchableOpacity onPress={handleClearRecentSearches}>
              <Text style={styles.clearButton}>{t('search.clearAll')}</Text>
            </TouchableOpacity>
          )}
        </View>
        <FlatList
          data={recentSearches}
          renderItem={renderRecentSearchItem}
          keyExtractor={(item, index) => `${item}-${index}`}
          scrollEnabled={false}
        />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header with Search Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon name="arrow-back" size={24} color={palette.text} />
        </TouchableOpacity>
        <View style={styles.searchBarContainer}>
          <SearchBar
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={() => {
              if (query.trim()) {
                saveRecentSearch(query);
              }
            }}
            onFilterPress={handleFilterPress}
            autoFocus={true}
          />
        </View>
      </View>

      {/* Content */}
      {query.trim() && results.length > 0 ? (
        <FlatList
          ref={flatListRef}
          data={results}
          renderItem={renderProductItem}
          keyExtractor={item => item.productId}
          numColumns={2}
          contentContainerStyle={styles.resultsList}
          columnWrapperStyle={styles.resultsRow}
          showsVerticalScrollIndicator={false}
          onScroll={saveScrollPosition}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={() => {
                if (query.trim()) {
                  // Trigger search again
                  setQuery(query);
                }
              }}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
        />
      ) : (
        <View style={styles.content}>{renderEmptyState()}</View>
      )}
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      backgroundColor: palette.surface,
    },
    backButton: {
      padding: 8,
      marginRight: 4,
    },
    searchBarContainer: {
      flex: 1,
    },
    content: {
      flex: 1,
    },
    resultsList: {
      padding: 16,
      paddingBottom: 20,
    },
    resultsRow: {
      justifyContent: 'space-between',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
      marginTop: 16,
      marginBottom: 8,
    },
    emptySubtitle: {
      fontSize: 14,
      color: palette.textSecondary,
      textAlign: 'center',
    },
    recentSearchesContainer: {
      padding: 16,
    },
    recentSearchesHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    recentSearchesTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: palette.text,
    },
    clearButton: {
      fontSize: 14,
      color: palette.primary,
      fontWeight: '600',
    },
    recentSearchItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      backgroundColor: palette.card,
      borderRadius: 12,
      marginBottom: 8,
      gap: 12,
    },
    recentSearchText: {
      flex: 1,
      fontSize: 16,
      color: palette.text,
    },
  });
};

export default SearchScreen;

