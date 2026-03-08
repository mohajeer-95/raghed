import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../context/ThemeContext';
import colors from '../theme/colors';

type RatingStarsProps = {
  value: number;
  max?: number;
  size?: number;
  editable?: boolean;
  onChange?: (value: number) => void;
  showValue?: boolean;
};

const RatingStarsComponent: React.FC<RatingStarsProps> = ({
  value,
  max = 5,
  size = 16,
  editable = false,
  onChange,
  showValue = false,
}) => {
  const {theme} = useTheme();
  const palette = theme.colors;

  const handlePress = (index: number) => {
    if (!editable || !onChange) {
      return;
    }
    const next = index + 1;
    onChange(next);
  };

  const stars = [];
  const fullStars = Math.floor(value);
  const hasHalfStar = value % 1 !== 0;

  for (let i = 0; i < max; i++) {
    let iconName: 'star' | 'star-half' | 'star-border' = 'star-border';
    if (i < fullStars) {
      iconName = 'star';
    } else if (i === fullStars && hasHalfStar) {
      iconName = 'star-half';
    }

    const star = (
      <Icon
        key={i}
        name={iconName}
        size={size}
        color={colors.star}
        style={styles.star}
      />
    );

    stars.push(
      editable ? (
        <TouchableOpacity
          key={i}
          onPress={() => handlePress(i)}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          {star}
        </TouchableOpacity>
      ) : (
        star
      ),
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.starsRow}>{stars}</View>
      {showValue && (
        <Text style={[styles.valueText, {color: palette.textSecondary}]}>
          {value.toFixed(1)}/{max}
        </Text>
      )}
    </View>
  );
};

export const RatingStars = memo(RatingStarsComponent);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starsRow: {
    flexDirection: 'row',
  },
  star: {
    marginRight: 2,
  },
  valueText: {
    marginLeft: 6,
    fontSize: 12,
    fontWeight: '600',
  },
});

export default RatingStars;


