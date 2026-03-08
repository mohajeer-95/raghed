import React, {memo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {Review} from '../types/review';
import RatingStars from './RatingStars';

type ReviewItemProps = {
  review: Review;
};

const formatDate = (value?: string) => {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return date.toLocaleDateString();
};

const ReviewItemComponent: React.FC<ReviewItemProps> = ({review}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;

  const initials = (review.user_name || '?')
    .split(' ')
    .filter(Boolean)
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          shadowColor: palette.shadow,
        },
      ]}>
      <View style={[styles.header, isRTL && styles.headerRTL]}>
        <View style={[styles.avatar, {backgroundColor: palette.primary + '20'}]}>
          <Text style={[styles.avatarText, {color: palette.primary}]}>{initials}</Text>
        </View>
        <View style={[styles.headerText, isRTL && styles.headerTextRTL]}>
          <Text
            style={[
              styles.userName,
              {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
            ]}>
            {review.user_name || '—'}
          </Text>
          <View style={styles.ratingRow}>
            <RatingStars value={review.rating} size={14} />
            <Text style={[styles.dateText, {color: palette.textSecondary}]}>
              {formatDate(review.created_at)}
            </Text>
          </View>
        </View>
      </View>

      {review.comment ? (
        <Text
          style={[
            styles.comment,
            {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
          ]}>
          {review.comment}
        </Text>
      ) : null}
    </View>
  );
};

export const ReviewItem = memo(ReviewItemComponent);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerRTL: {
    flexDirection: 'row-reverse',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 14,
    fontWeight: '700',
  },
  headerText: {
    flex: 1,
    marginLeft: 10,
  },
  headerTextRTL: {
    marginLeft: 0,
    marginRight: 10,
    alignItems: 'flex-end',
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    gap: 6,
  },
  dateText: {
    fontSize: 11,
  },
  comment: {
    fontSize: 13,
    lineHeight: 18,
  },
});

export default ReviewItem;


