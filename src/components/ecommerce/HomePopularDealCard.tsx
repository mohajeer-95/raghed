import React, {useMemo} from 'react';
import {Dimensions, Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import colors from '../../theme/colors';
import {Product} from '../../data/mockEcommerceData';
import {useCurrency} from '../../hooks/useCurrency';
import PressableFeedback from '../common/PressableFeedback';

type HomePopularDealCardProps = {
  product: Product;
  onPress?: (productId: string) => void;
  onWishlistToggle?: (productId: string) => void;
  onAddToCart?: (productId: string) => void;
  addingToCart?: boolean;
};

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const H_PADDING = 16;
const GAP = 12;
const CARD_WIDTH = Math.round((SCREEN_WIDTH - H_PADDING * 2 - GAP) / 2);
const CARD_HEIGHT = 268;
const IMAGE_AREA_HEIGHT = 128;
const INFO_AREA_MIN_HEIGHT = 76;

const HomePopularDealCard: React.FC<HomePopularDealCardProps> = ({
  product,
  onPress,
  onWishlistToggle,
  onAddToCart,
  addingToCart = false,
}) => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const handlePress = () => onPress?.(product.id);
  const handleWishlist = (e: any) => {
    e.stopPropagation();
    onWishlistToggle?.(product.id);
  };
  const handleAdd = (e: any) => {
    e.stopPropagation();
    onAddToCart?.(product.id);
  };

  const unitText = product.unit || product.category || '';

  return (
    <PressableFeedback
      feedbackType="scale"
      pressScale={0.97}
      onPress={handlePress}
      style={styles.container}>
      {/* Discount badge */}
      {!!product.discount && (
        <View style={styles.discountBadge}>
          <Text style={styles.discountText}>-{Math.round(product.discount)}%</Text>
        </View>
      )}

      {/* Wishlist */}
      <PressableFeedback
        feedbackType="opacity"
        pressOpacity={0.7}
        onPress={handleWishlist}
        style={styles.wishlistButton}
        hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
        <Icon
          name={product.inWishlist ? 'favorite' : 'favorite-border'}
          size={22}
          color={product.inWishlist ? colors.error : palette.textSecondary}
        />
      </PressableFeedback>

      {/* Image */}
      <View style={styles.imageArea}>
        <View style={styles.imageCircle} />
        <Image source={{uri: product.imageUrl}} style={styles.image} resizeMode="contain" />
      </View>

      {/* Price + titles */}
      <View style={styles.infoArea}>
        <Text style={styles.price} numberOfLines={1}>
          {formatFromSar(product.price)}
        </Text>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>
        {!!unitText ? (
          <Text style={styles.unit} numberOfLines={2} ellipsizeMode="tail">
            {unitText}
          </Text>
        ) : null}
      </View>

      {/* Add to cart bar */}
      <PressableFeedback
        feedbackType="opacity"
        pressOpacity={0.85}
        onPress={handleAdd}
        disabled={!onAddToCart || addingToCart}
        style={[
          styles.addBar,
          (!onAddToCart || addingToCart) && {opacity: 0.6},
        ]}>
        <View style={styles.addBarContent}>
          <Icon name="shopping-bag" size={18} color={palette.primary} />
          <Text style={styles.addText}>
            {addingToCart
              ? t('homePopularDealCard.adding')
              : t('homePopularDealCard.addToCart')}
          </Text>
        </View>
      </PressableFeedback>
    </PressableFeedback>
  );
};

export const HOME_POPULAR_DEAL_CARD = {
  CARD_WIDTH,
  CARD_HEIGHT,
  GAP,
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      backgroundColor: palette.surface,
      borderRadius: 7,
      borderWidth: 1,
      borderColor: theme.name === 'dark' ? palette.border : 'rgba(0,0,0,0.06)',
      overflow: 'hidden',
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 10},
      shadowOpacity: theme.name === 'dark' ? 0.28 : 0.08,
      shadowRadius: 18,
      elevation: 4,
      marginBottom: GAP,
    },
    discountBadge: {
      position: 'absolute',
      top: 10,
      left: 10,
      zIndex: 2,
      backgroundColor: '#FFE5E5',
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    discountText: {
      color: colors.error,
      fontSize: 12,
      fontWeight: '800',
    },
    wishlistButton: {
      position: 'absolute',
      top: 8,
      right: 8,
      zIndex: 2,
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
    },
    imageArea: {
      height: IMAGE_AREA_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: palette.productImageWell,
    },
    imageCircle: {
      position: 'absolute',
      width: 92,
      height: 92,
      borderRadius: 46,
      backgroundColor: `${palette.success}18`,
    },
    image: {
      width: 120,
      height: 120,
    },
    infoArea: {
      minHeight: INFO_AREA_MIN_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
      paddingVertical: 4,
      flexShrink: 0,
    },
    price: {
      color: palette.success,
      fontWeight: '800',
      fontSize: 16,
      lineHeight: 20,
      marginTop: 2,
      marginBottom: 4,
      textAlign: 'center',
    },
    name: {
      color: palette.text,
      fontWeight: '800',
      fontSize: 16,
      lineHeight: 20,
      textAlign: 'center',
      marginBottom: 2,
    },
    unit: {
      color: palette.textSecondary,
      fontSize: 12,
      lineHeight: 17,
      fontWeight: '600',
      textAlign: 'center',
      width: '100%',
    },
    addBar: {
      borderTopWidth: 1,
      borderTopColor: theme.name === 'dark' ? palette.border : 'rgba(0,0,0,0.06)',
      paddingVertical: 12,
      paddingHorizontal: 12,
      backgroundColor: palette.surface,
    },
    addBarContent: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    addText: {
      fontSize: 14,
      fontWeight: '700',
      color: palette.textSecondary,
    },
  });
};

export default HomePopularDealCard;


