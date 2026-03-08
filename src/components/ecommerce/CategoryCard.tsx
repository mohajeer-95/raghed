import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import colors from '../../theme/colors';
import {Category} from '../../data/mockEcommerceData';
import PressableFeedback from '../common/PressableFeedback';

interface CategoryCardProps {
  category: Category;
  onPress?: (categoryId: string) => void;
}

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const CARD_WIDTH = 120;
const CARD_HEIGHT = 150;

const CategoryCard: React.FC<CategoryCardProps> = ({category, onPress}) => {
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const styles = React.useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const handlePress = () => {
    onPress?.(category.id);
  };

  // Generate gradient colors from the category color
  const getGradientColors = (baseColor: string) => {
    // Simple gradient - you can enhance this
    return [baseColor, `${baseColor}CC`];
  };

  return (
    <PressableFeedback
      feedbackType="scale"
      pressScale={0.95}
      onPress={handlePress}
      style={styles.container}>
      <LinearGradient
        colors={getGradientColors(category.color)}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={styles.gradient}>
        <View style={styles.imageContainer}>
          <Image
            source={{uri: category.imageUrl}}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
        <Text style={styles.categoryName} numberOfLines={2}>
          {category.name}
        </Text>
      </LinearGradient>
    </PressableFeedback>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      marginRight: isRTL ? 0 : 12,
      marginLeft: isRTL ? 12 : 0,
      borderRadius: 16,
      overflow: 'hidden',
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    gradient: {
      flex: 1,
      borderRadius: 16,
      padding: 12,
      justifyContent: 'space-between',
    },
    imageContainer: {
      width: '100%',
      height: 80,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: colors.overlayWhiteLight,
      marginBottom: 8,
    },
    image: {
      width: '100%',
      height: '100%',
    },
    categoryName: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.white,
      textAlign: 'center',
    },
  });
};

export default CategoryCard;
