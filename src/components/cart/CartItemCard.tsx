import React, {memo} from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {useCurrency} from '../../hooks/useCurrency';
import {AppTheme} from '../../theme/themes';
import PressableFeedback from '../common/PressableFeedback';

export type CartItemCardProps = {
  itemName: string;
  itemImage?: string;
  itemPrice: number;
  quantity: number;
  readOnly?: boolean;
  onQuantityChange?: (nextQty: number) => void;
  onRemove?: () => void;
};

const CartItemCardComponent: React.FC<CartItemCardProps> = ({
  itemName,
  itemImage,
  itemPrice,
  quantity,
  readOnly = false,
  onQuantityChange,
  onRemove,
}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;
  const styles = createStyles(theme, isRTL);

  const handleIncrease = () => {
    if (readOnly || !onQuantityChange) {
      return;
    }
    onQuantityChange(quantity + 1);
  };

  const handleDecrease = () => {
    if (readOnly || !onQuantityChange) {
      return;
    }
    const next = Math.max(1, quantity - 1);
    onQuantityChange(next);
  };

  const formatPrice = (price: number) => {
    return formatFromSar(price);
  };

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
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <View style={[styles.imageWrapper, isRTL && styles.imageWrapperRTL]}>
          {itemImage ? (
            <Image source={{uri: itemImage}} style={styles.image} />
          ) : (
            <View
              style={[
                styles.placeholder,
                {backgroundColor: palette.surfaceAlt || palette.background},
              ]}>
              <Icon name="shopping-bag" size={20} color={palette.textSecondary} />
            </View>
          )}
        </View>
        <View style={styles.info}>
          <Text
            style={[styles.name, {color: palette.text}]}
            numberOfLines={2}
            textAlign={isRTL ? 'right' : 'left'}>
            {itemName}
          </Text>
          <Text
            style={[styles.price, {color: palette.textSecondary}]}
            textAlign={isRTL ? 'right' : 'left'}>
            {formatPrice(itemPrice)}
          </Text>
        </View>
        {!readOnly && (
          <PressableFeedback
            feedbackType="opacity"
            pressOpacity={0.7}
            onPress={onRemove}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
            style={styles.removeButton}>
            <Icon name="trash-2" size={18} color={palette.error} />
          </PressableFeedback>
        )}
      </View>

      <View style={[styles.footerRow, isRTL && styles.footerRowRTL]}>
        <View style={[styles.quantity, isRTL && styles.quantityRTL]}>
          <PressableFeedback
            feedbackType="opacity"
            pressOpacity={0.7}
            onPress={handleDecrease}
            disabled={readOnly}
            style={[
              styles.iconButton,
              {borderColor: palette.border, opacity: readOnly ? 0.5 : 1},
            ]}>
            <Icon name="minus" size={16} color={palette.text} />
          </PressableFeedback>
          <Text style={[styles.qtyText, {color: palette.text}]}>{quantity}</Text>
          <PressableFeedback
            feedbackType="opacity"
            pressOpacity={0.7}
            onPress={handleIncrease}
            disabled={readOnly}
            style={[
              styles.iconButton,
              {borderColor: palette.border, opacity: readOnly ? 0.5 : 1},
            ]}>
            <Icon name="plus" size={16} color={palette.text} />
          </PressableFeedback>
        </View>

        <Text style={[styles.total, {color: palette.text}]} textAlign={isRTL ? 'left' : 'right'}>
          {formatPrice(itemPrice * quantity)}
        </Text>
      </View>
    </View>
  );
};

export const CartItemCard = memo(CartItemCardComponent);

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    card: {
      borderWidth: 1,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      shadowOffset: {width: 0, height: 6},
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 4,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rowRTL: {
      flexDirection: 'row-reverse',
    },
    imageWrapper: {
      width: 60,
      height: 60,
      borderRadius: 12,
      overflow: 'hidden',
      marginRight: 14,
    },
    imageWrapperRTL: {
      marginRight: 0,
      marginLeft: 14,
    },
    image: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    placeholder: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    info: {
      flex: 1,
    },
    name: {
      fontSize: 16,
      fontWeight: '700',
      marginBottom: 6,
      lineHeight: 22,
    },
    price: {
      fontSize: 15,
      fontWeight: '600',
    },
    removeButton: {
      padding: 4,
    },
    footerRow: {
      marginTop: 14,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    footerRowRTL: {
      flexDirection: 'row-reverse',
    },
    quantity: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    quantityRTL: {
      flexDirection: 'row-reverse',
    },
    iconButton: {
      width: 36,
      height: 36,
      borderRadius: 10,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    qtyText: {
      minWidth: 32,
      textAlign: 'center',
      fontSize: 16,
      fontWeight: '700',
    },
    total: {
      fontSize: 17,
      fontWeight: '700',
    },
  });
};
