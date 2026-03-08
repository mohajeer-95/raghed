import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {AppTheme} from '../theme/themes';
import {MainStackParamList} from '../types';
import HomeCategoryCard from '../components/ecommerce/HomeCategoryCard';
import {useCategories} from '../hooks/useCategories';
import {CategoriesGridSkeleton} from '../components/ecommerce/SkeletonLoader';
import colors from '../theme/colors';

type CategoriesListNavigationProp = NativeStackNavigationProp<
  MainStackParamList,
  'CategoriesList'
>;

const CategoriesListScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const navigation = useNavigation<CategoriesListNavigationProp>();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch categories from API
  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    error: categoriesError,
    refetch: refetchCategories,
  } = useCategories();

  const handleBack = () => {
    navigation.goBack();
  };

  const handleCategoryPress = (categoryId: string) => {
    // Navigate to filtered products list
    navigation.navigate('AllProducts', {categoryId});
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetchCategories();
    } catch (error) {
      console.error('Error refreshing categories:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleRetry = () => {
    refetchCategories();
  };

  const renderCategoryItem = ({item}: {item: typeof categories[0]}) => (
    <HomeCategoryCard category={item} onPress={handleCategoryPress} variant="grid" />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Feather name="grid" size={72} color={palette.textSecondary} />
      </View>
      <Text style={styles.emptyTitle}>{t('categories.empty.title')}</Text>
      <Text style={styles.emptySubtitle}>
        {t('categories.empty.subtitle')}
      </Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorContainer}>
      <View style={styles.errorIconContainer}>
        <Feather name="alert-circle" size={64} color={palette.error} />
      </View>
      <Text style={styles.errorTitle}>{t('categories.error.title')}</Text>
      <Text style={styles.errorSubtitle}>
        {t('categories.error.subtitle')}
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
        <Text style={styles.retryText}>{t('categories.error.retry')}</Text>
      </TouchableOpacity>
    </View>
  );

  // Loading state
  if (isLoadingCategories && categories.length === 0) {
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
          <Text style={styles.headerTitle}>{t('categories.title')}</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.skeletonContainer}>
          <CategoriesGridSkeleton />
        </View>
      </SafeAreaView>
    );
  }

  // Error state
  if (categoriesError && categories.length === 0) {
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
          <Text style={styles.headerTitle}>{t('categories.title')}</Text>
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
        <Text style={styles.headerTitle}>{t('categories.title')}</Text>
        <View style={styles.headerRight} />
      </View>

      {/* Categories List */}
      <FlatList
        style={styles.list}
        data={categories}
        renderItem={renderCategoryItem}
        keyExtractor={item => item.id}
        numColumns={3}
        contentContainerStyle={[
          styles.listContent,
          categories.length === 0 && styles.listContentEmpty,
        ]}
        columnWrapperStyle={styles.listRow}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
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
      // Make top safe-area (above header) match the header background.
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
      letterSpacing: 0.3,
    },
    headerRight: {
      width: 32,
    },
    listContent: {
      paddingHorizontal: 18,
      paddingTop: 18,
      paddingBottom: 26,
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

export default CategoriesListScreen;
