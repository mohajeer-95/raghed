import React, {useMemo, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NavigationProp, RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {useTranslation} from 'react-i18next';
import {MainStackParamList} from '../types';
import RatingStars from '../components/RatingStars';
import {reviewService} from '../services/reviews';
import Toast from 'react-native-toast-message';
import {useQueryClient} from '@tanstack/react-query';
import {useNavigationGuard} from '../utils/navigationGuard';

type AddReviewRouteProp = RouteProp<MainStackParamList, 'AddReview'>;

const AddReviewScreen: React.FC = () => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const palette = theme.colors;
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<AddReviewRouteProp>();
  const queryClient = useQueryClient();
  const {isNavigating, handleNavigation} = useNavigationGuard();

  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const productId = route.params?.productId;
  const productName = route.params?.productName ?? '';

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSubmit = async () => {
    if (!productId) {
      return;
    }
    if (!rating || rating <= 0) {
      Toast.show({
        type: 'error',
        text1: t('reviews.errorTitle'),
        text2: t('reviews.ratingRequired'),
      });
      return;
    }

    // Prevent double taps
    if (submitting || isNavigating) {
      return;
    }

    setSubmitting(true);
    try {
      const numericId = Number(productId);
      const product_id = Number.isNaN(numericId) ? productId : numericId;

      await reviewService.create({
        product_id,
        rating,
        comment: comment.trim() || undefined,
      });

      await queryClient.invalidateQueries({queryKey: ['reviews', productId]});

      Toast.show({
        type: 'success',
        text1: t('reviews.successTitle'),
        text2: t('reviews.successMessage'),
      });

      handleNavigation(() => {
        navigation.goBack();
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('reviews.errorTitle'),
        text2: error?.response?.data?.message || error?.message || t('reviews.errorMessage'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: palette.surface}]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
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
              {t('reviews.addReviewButton')}
            </Text>
            {productName ? (
              <Text
                style={[styles.headerSubtitle, {color: palette.textSecondary}]}
                numberOfLines={1}>
                {productName}
              </Text>
            ) : null}
          </View>
          <View style={styles.headerRight} />
        </View>

        <ScrollView
          style={[styles.scroll, {backgroundColor: palette.background}]}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={[styles.label, {color: palette.text}]}>
              {t('reviews.ratingLabel')}
            </Text>
            <View style={styles.ratingRow}>
              <RatingStars
                value={rating}
                editable
                size={28}
                onChange={setRating}
              />
              {rating > 0 && (
                <Text style={[styles.ratingValue, {color: palette.textSecondary}]}>
                  {rating.toFixed(1)}/5
                </Text>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.label, {color: palette.text}]}>
              {t('reviews.commentLabel')}
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  borderColor: palette.border,
                  color: palette.text,
                },
              ]}
              multiline
              value={comment}
              onChangeText={setComment}
              placeholder={t('reviews.commentPlaceholder')}
              placeholderTextColor={palette.textSecondary}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              {
                backgroundColor:
                  !rating || submitting ? palette.border : palette.primary,
              },
            ]}
            onPress={handleSubmit}
            disabled={!rating || submitting || isNavigating}
            activeOpacity={0.8}>
            <Text style={[styles.submitText, {color: palette.surface}]}>
              {submitting ? t('common.loading') : t('reviews.submit')}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const createStyles = (theme: any, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    flex: {
      flex: 1,
    },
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
    headerRight: {
      width: 28,
    },
    scroll: {
      flex: 1,
    },
    content: {
      padding: 16,
      gap: 16,
    },
    section: {
      gap: 6,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      textAlign: isRTL ? 'right' : 'left',
    },
    ratingRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    ratingValue: {
      fontSize: 14,
      fontWeight: '600',
    },
    textArea: {
      minHeight: 120,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
    },
    submitButton: {
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 8,
    },
    submitText: {
      fontSize: 16,
      fontWeight: '700',
    },
  });
};

export default AddReviewScreen;


