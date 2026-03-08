import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import {Product} from '../../data/mockEcommerceData';
import colors from '../../theme/colors';
import {useCurrency} from '../../hooks/useCurrency';
import PressableFeedback from '../common/PressableFeedback';

interface ProductCardProps {
  product: Product;
  onPress?: (productId: string) => void;
  onWishlistToggle?: (productId: string) => void;
  quantity?: number;
  onIncreaseQuantity?: (productId: string) => void;
  onDecreaseQuantity?: (productId: string) => void;
  onAddToCart?: (productId: string) => void;
  addingToCart?: boolean;
}

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2; // 16px padding + 16px gap
const CARD_HEIGHT = 220;

const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onPress,
  onWishlistToggle,
  quantity = 1,
  onIncreaseQuantity,
  onDecreaseQuantity,
  onAddToCart,
  addingToCart = false,
}) => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;
  const styles = React.useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const handlePress = () => {
    onPress?.(product.id);
  };

  const handleWishlistPress = (e: any) => {
    e.stopPropagation();
    onWishlistToggle?.(product.id);
  };

  const formatPrice = (price: number) => {
    return formatFromSar(price);
  };

  return (
    <PressableFeedback
      feedbackType="scale"
      pressScale={0.97}
      onPress={handlePress}
      style={styles.container}>
      <View style={styles.imageContainer}>
        <Image
          source={{uri: product.imageUrl}}
          style={styles.image}
          resizeMode="cover"
        />
        {product.discount && (
          <View style={[styles.discountBadge, isRTL && styles.discountBadgeRTL]}>
            <Text style={styles.discountText}>-{product.discount}%</Text>
          </View>
        )}
        <PressableFeedback
          feedbackType="opacity"
          pressOpacity={0.7}
          style={[styles.wishlistButton, isRTL && styles.wishlistButtonRTL]}
          onPress={handleWishlistPress}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon
            name={product.inWishlist ? 'favorite' : 'favorite-border'}
            size={22}
            color={product.inWishlist ? colors.error : colors.white}
          />
        </PressableFeedback>
      </View>

      <View style={styles.content}>
        <Text style={styles.productName} numberOfLines={2}>
          {product.name}
        </Text>
        <View style={[styles.priceContainer, isRTL && styles.priceContainerRTL]}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          {product.originalPrice && (
            <Text style={styles.originalPrice}>
              {formatPrice(product.originalPrice)}
            </Text>
          )}
        </View>
        {product.rating && (
          <View style={[styles.ratingContainer, isRTL && styles.ratingContainerRTL]}>
            <Icon name="star" size={14} color={colors.star} />
            <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
          </View>
        )}

        {onAddToCart && (
          <View style={[styles.actionRow, isRTL && styles.actionRowRTL]}>
            <View style={[styles.quantityControls, isRTL && styles.quantityControlsRTL]}>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => onDecreaseQuantity?.(product.id)}
                hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                <Icon name="remove" size={18} color={styles.qtyText.color} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyButton}
                onPress={() => onIncreaseQuantity?.(product.id)}
                hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                <Icon name="add" size={18} color={styles.qtyText.color} />
              </TouchableOpacity>
            </View>

            <PressableFeedback
              feedbackType="opacity"
              pressOpacity={0.85}
              style={[
                styles.addButton,
                {backgroundColor: palette.primary, opacity: addingToCart ? 0.6 : 1},
              ]}
              onPress={() => onAddToCart(product.id)}
              disabled={addingToCart}>
              <Text style={styles.addButtonText}>
                {addingToCart ? t('common.loading') : t('common.add')}
              </Text>
            </PressableFeedback>
          </View>
        )}
      </View>
    </PressableFeedback>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      backgroundColor: palette.card,
      borderRadius: 16,
      overflow: 'hidden',
      marginBottom: 16,
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
      borderWidth: 1,
      borderColor: palette.border,
    },
    imageContainer: {
      width: '100%',
      height: 140,
      position: 'relative',
      backgroundColor: palette.background,
    },
    image: {
      width: '100%',
      height: '100%',
    },
    discountBadge: {
      position: 'absolute',
      top: 8,
      left: 8,
      backgroundColor: colors.error,
      borderRadius: 12,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    discountBadgeRTL: {
      left: undefined,
      right: 8,
    },
    discountText: {
      color: colors.white,
      fontSize: 12,
      fontWeight: '700',
    },
    wishlistButton: {
      position: 'absolute',
      top: 8,
      right: 8,
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.overlay,
      justifyContent: 'center',
      alignItems: 'center',
    },
    wishlistButtonRTL: {
      right: undefined,
      left: 8,
    },
    content: {
      padding: 12,
      flex: 1,
      justifyContent: 'space-between',
    },
    productName: {
      fontSize: 14,
      fontWeight: '600',
      color: palette.text,
      marginBottom: 6,
      minHeight: 36,
      textAlign: isRTL ? 'right' : 'left',
    },
    priceContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 4,
    },
    priceContainerRTL: {
      flexDirection: 'row-reverse',
    },
    price: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.success,
    },
    originalPrice: {
      fontSize: 12,
      color: palette.textSecondary,
      textDecorationLine: 'line-through',
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    ratingContainerRTL: {
      flexDirection: 'row-reverse',
    },
    rating: {
      fontSize: 12,
      color: palette.textSecondary,
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 10,
      gap: 8,
    },
    actionRowRTL: {
      flexDirection: 'row-reverse',
    },
    quantityControls: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      borderRadius: 10,
      paddingHorizontal: 6,
      paddingVertical: 4,
    },
    quantityControlsRTL: {
      flexDirection: 'row-reverse',
    },
    qtyButton: {
      padding: 4,
    },
    qtyText: {
      minWidth: 28,
      textAlign: 'center',
      fontSize: 14,
      fontWeight: '700',
      color: palette.text,
    },
    addButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 10,
      alignItems: 'center',
    },
    addButtonText: {
      color: palette.onPrimary || colors.white,
      fontWeight: '700',
      fontSize: 14,
    },
  });
};

export default ProductCard;
