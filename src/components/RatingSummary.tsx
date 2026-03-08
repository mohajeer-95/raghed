import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import RatingStars from './RatingStars';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';

type RatingSummaryProps = {
  rating: number;
  count: number;
  onPress?: () => void;
};

const RatingSummaryComponent: React.FC<RatingSummaryProps> = ({
  rating,
  count,
  onPress,
}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const palette = theme.colors;

  const Wrapper: React.ComponentType<any> = onPress ? TouchableOpacity : View;

  return (
    <Wrapper
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          shadowColor: palette.shadow,
        },
      ]}>
      <View style={[styles.content, isRTL && styles.contentRTL]}>
        <View style={styles.leftColumn}>
          <Text
            style={[
              styles.ratingValue,
              {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
            ]}>
            {rating.toFixed(1)}
          </Text>
          <RatingStars value={rating} size={16} />
          <Text
            style={[
              styles.countText,
              {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
            ]}>
            {count > 0
              ? t('product.reviews.count', {count})
              : t('product.reviews.noReviews')}
          </Text>
        </View>
        {onPress && (
          <View style={styles.actionRow}>
            <Text style={[styles.actionText, {color: palette.primary}]}>
              {t('product.reviews.viewAll')}
            </Text>
            <Icon
              name={isRTL ? 'chevron-left' : 'chevron-right'}
              size={18}
              color={palette.primary}
            />
          </View>
        )}
      </View>
    </Wrapper>
  );
};

export const RatingSummary = memo(RatingSummaryComponent);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contentRTL: {
    flexDirection: 'row-reverse',
  },
  leftColumn: {
    flex: 1,
    gap: 4,
  },
  ratingValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  countText: {
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 12,
  },
  actionText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

export default RatingSummary;


