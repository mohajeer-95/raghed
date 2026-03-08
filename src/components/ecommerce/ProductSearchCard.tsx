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
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import colors from '../../theme/colors';
import {useCurrency} from '../../hooks/useCurrency';
import PressableFeedback from '../common/PressableFeedback';

export interface ProductSearchResult {
  productId: string;
  name: string;
  mainImage: string;
  price: number;
  discount?: number;
  category: string;
  rating?: number;
  inWishlist?: boolean;
}

interface ProductSearchCardProps {
  product: ProductSearchResult;
  searchQuery?: string;
  onPress?: (productId: string) => void;
  onWishlistToggle?: (productId: string) => void;
}

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2; // 16px padding + 16px gap

const ProductSearchCard: React.FC<ProductSearchCardProps> = ({
  product,
  searchQuery = '',
  onPress,
  onWishlistToggle,
}) => {
  const {theme} = useTheme();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;
  const styles = React.useMemo(() => createStyles(theme), [theme]);

  const handlePress = () => {
    //onPress?.(product.productId);
    console.log('PPPPP', product)
  };

  const handleWishlistPress = (e: any) => {
    e.stopPropagation();
    onWishlistToggle?.(product.productId);
  };

  // Highlight search query in product name
  const highlightText = (text: string, query: string) => {
    if (!query.trim()) {
      return <Text style={styles.productName}>{text}</Text>;
    }

    const parts = text.split(new RegExp(`(${query})`, 'gi'));
    return (
      <Text style={styles.productName} numberOfLines={2}>
        {parts.map((part, index) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <Text key={index} style={styles.highlightedText}>
              {part}
            </Text>
          ) : (
            part
          ),
        )}
      </Text>
    );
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
        {product.mainImage ? (
          <Image
            source={{uri: product.mainImage}}
            style={styles.image}
            resizeMode="cover"
            onError={(error) => {
              console.log('[ProductSearchCard] Image load error for:', product.mainImage, error.nativeEvent.error);
            }}
            onLoadStart={() => {
              console.log('[ProductSearchCard] Loading image:', product.mainImage);
            }}
            onLoadEnd={() => {
              console.log('[ProductSearchCard] Image loaded successfully:', product.mainImage);
            }}
          />
        ) : (
          <View style={[styles.image, styles.placeholderImage]}>
            <Icon name="image" size={40} color={palette.textSecondary} />
          </View>
        )}
        {product.discount && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{product.discount}%</Text>
          </View>
        )}
        <PressableFeedback
          feedbackType="opacity"
          pressOpacity={0.7}
          style={styles.wishlistButton}
          onPress={handleWishlistPress}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon
            name={product.inWishlist ? 'favorite' : 'favorite-border'}
            size={20}
            color={product.inWishlist ? colors.error : colors.white}
          />
        </PressableFeedback>
      </View>

      <View style={styles.content}>
        {highlightText(product.name, searchQuery)}
        <Text style={styles.categoryName}>{product.category}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
          {product.rating && (
            <View style={styles.ratingContainer}>
              <Icon name="star" size={12} color={colors.star} />
              <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
            </View>
          )}
        </View>
      </View>
    </PressableFeedback>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      width: CARD_WIDTH,
      backgroundColor: palette.card,
      borderRadius: 12,
      overflow: 'hidden',
      marginBottom: 12,
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.08,
      shadowRadius: 8,
      elevation: 3,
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
      borderRadius: 10,
    },
    placeholderImage: {
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: palette.background,
    },
    discountBadge: {
      position: 'absolute',
      top: 8,
      left: 8,
      backgroundColor: colors.error,
      borderRadius: 8,
      paddingHorizontal: 6,
      paddingVertical: 3,
    },
    discountText: {
      color: colors.white,
      fontSize: 11,
      fontWeight: '700',
    },
    wishlistButton: {
      position: 'absolute',
      top: 8,
      right: 8,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: 'rgba(0, 0, 0, 0.3)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    content: {
      padding: 12,
    },
    productName: {
      fontSize: 14,
      fontWeight: '600',
      color: palette.text,
      marginBottom: 4,
      minHeight: 36,
    },
    highlightedText: {
      backgroundColor: colors.yellow,
      color: palette.text,
      fontWeight: '700',
    },
    categoryName: {
      fontSize: 12,
      color: palette.textSecondary,
      marginBottom: 6,
    },
    priceRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    price: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.success,
    },
    ratingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },
    rating: {
      fontSize: 11,
      color: palette.textSecondary,
    },
  });
};

export default ProductSearchCard;

