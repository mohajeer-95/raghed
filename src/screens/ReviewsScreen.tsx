import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NavigationProp, RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useQuery, useQueryClient} from '@tanstack/react-query';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {useTranslation} from 'react-i18next';
import {MainStackParamList} from '../types';
import {reviewService} from '../services/reviews';
import {Review} from '../types/review';
import ReviewItem from '../components/ReviewItem';
import RatingSummary from '../components/RatingSummary';

type ReviewsRouteProp = RouteProp<MainStackParamList, 'Reviews'>;

const ReviewsScreen: React.FC = () => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const palette = theme.colors;
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<ReviewsRouteProp>();
  const queryClient = useQueryClient();

  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const productId = route.params?.productId;
  const productName = route.params?.productName ?? '';

  const [refreshing, setRefreshing] = useState(false);

  const {data, isLoading, isError, refetch, isRefetching} = useQuery<Review[]>({
    queryKey: ['reviews', productId],
    enabled: !!productId,
    queryFn: () => reviewService.list(productId!),
  });

  const reviews = data ?? [];
  const reviewsCount = reviews.length;
  const averageRating =
    reviewsCount > 0
      ? reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviewsCount
      : route.params?.initialRating ?? 0;

  /**
   * Professional back navigation handler
   * - Uses goBack() to maintain proper navigation stack
   * - Falls back to ProductDetails or Home if navigation stack is empty
   */
  const handleBack = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else if (productId) {
      // Fallback: navigate to ProductDetails if goBack doesn't work
      navigation.navigate('ProductDetails', {productId: String(productId)});
    } else {
      // Final fallback: navigate to Home
      navigation.navigate('Home');
    }
  }, [navigation, productId]);

  const handleAddReview = () => {
    navigation.navigate('AddReview', {
      productId: String(productId),
      productName,
    });
  };

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [refetch]);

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

  const renderItem = ({item}: {item: Review}) => <ReviewItem review={item} />;

  const keyExtractor = (item: Review) => String(item.id);

  const ListEmpty = () => {
    if (isLoading || isRefetching) {
      return null;
    }
    return (
      <View style={styles.emptyContainer}>
        <Text style={[styles.emptyTitle, {color: palette.text}]}>
          {t('reviews.emptyTitle')}
        </Text>
        <Text style={[styles.emptySubtitle, {color: palette.textSecondary}]}>
          {t('reviews.emptySubtitle')}
        </Text>
        <TouchableOpacity
          style={[styles.primaryButton, {backgroundColor: palette.primary}]}
          onPress={handleAddReview}
          activeOpacity={0.8}>
          <Text style={[styles.primaryButtonText, {color: palette.surface}]}>
            {t('reviews.addReviewButton')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: palette.surface}]}>
      <View style={styles.header}>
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
        <View style={styles.headerCenter}>
          <Text
            style={[styles.headerTitle, {color: palette.text}]}
            numberOfLines={1}>
            {productName || t('product.reviews.title')}
          </Text>
          <Text style={[styles.headerSubtitle, {color: palette.textSecondary}]}>
            {t('product.reviews.title')}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleAddReview}
          style={styles.headerAction}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon name="rate-review" size={22} color={palette.primary} />
        </TouchableOpacity>
      </View>

      {isLoading && !reviews.length ? (
        <View style={[styles.loadingContainer, {backgroundColor: palette.background}]}>
          <ActivityIndicator size="large" color={palette.primary} />
        </View>
      ) : (
        <FlatList
          style={{backgroundColor: palette.background}}
          data={reviews}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <RatingSummary
                rating={averageRating || 0}
                count={reviewsCount}
              />
              <TouchableOpacity
                style={[styles.primaryButton, {backgroundColor: palette.primary}]}
                onPress={handleAddReview}
                activeOpacity={0.8}>
                <Text
                  style={[styles.primaryButtonText, {color: palette.surface}]}>
                  {t('reviews.addReviewButton')}
                </Text>
              </TouchableOpacity>
            </View>
          }
          ListEmptyComponent={ListEmpty}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const createStyles = (theme: any, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    header: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      backgroundColor: palette.surface,
    },
    backButton: {
      padding: 4,
    },
    headerCenter: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
    },
    headerSubtitle: {
      fontSize: 12,
      marginTop: 2,
    },
    headerAction: {
      padding: 4,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    listContent: {
      paddingVertical: 12,
    },
    listHeader: {
      paddingHorizontal: 16,
      marginBottom: 8,
      gap: 8,
    },
    emptyContainer: {
      paddingHorizontal: 24,
      paddingVertical: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 8,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontSize: 14,
      textAlign: 'center',
      marginBottom: 16,
    },
    primaryButton: {
      borderRadius: 12,
      paddingVertical: 12,
      paddingHorizontal: 18,
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'stretch',
    },
    primaryButtonText: {
      fontSize: 14,
      fontWeight: '700',
    },
  });
};

export default ReviewsScreen;


