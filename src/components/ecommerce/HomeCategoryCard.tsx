import React, {useMemo, useState} from 'react';
import {
  Dimensions,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MCI from 'react-native-vector-icons/MaterialCommunityIcons';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import colors from '../../theme/colors';
import {Category} from '../../data/mockEcommerceData';
import {resolveAssetUrl} from '../../utils/media';
import PressableFeedback from '../common/PressableFeedback';

type HomeCategoryCardProps = {
  category: Category;
  onPress?: (categoryId: string) => void;
  /**
   * home: horizontal row (built-in side spacing)
   * grid: used in Categories list screen (spacing handled by FlatList)
   */
  variant?: 'home' | 'grid';
};

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

// Match old implementation proportions:
// width: wp("29%"), height: hp("18"), marginRight: wp("2"), borderRadius: wp("2")
const CARD_WIDTH = Math.round(SCREEN_WIDTH * 0.29);
const CARD_HEIGHT = Math.round(SCREEN_HEIGHT * 0.18);
const MARGIN_RIGHT = Math.round(SCREEN_WIDTH * 0.02);
const MARGIN_BOTTOM = Math.round(SCREEN_WIDTH * 0.02);
const RADIUS = Math.round(SCREEN_WIDTH * 0.02);
const ICON_SIZE = Math.round(SCREEN_HEIGHT * 0.08); // hp(8)

const HomeCategoryCard: React.FC<HomeCategoryCardProps> = ({
  category,
  onPress,
  variant = 'home',
}) => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);
  const [bgFailed, setBgFailed] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  const handlePress = () => onPress?.(category.id);

  const primaryColor = category.color || theme.colors.primary;
  const secondaryColor = `${primaryColor}CC`; // close to old behavior (slightly softer)
  const iconBgColor = primaryColor;

  const primaryTitle = useMemo(() => (category.name || '').toUpperCase(), [category.name]);
  const secondaryTitle = useMemo(() => {
    const raw = category.secondaryTitle?.trim();
    if (raw) return raw.toUpperCase();
    // fallback if backend doesn't provide: FRESH / ORGANIC
    const n = (category.name || '').toLowerCase();
    if (n.includes('vegetable') || n.includes('veg')) return t('homeCategoryCard.organic');
    return t('homeCategoryCard.fresh');
  }, [category.name, category.secondaryTitle, t]);

  const bgURI = useMemo(
    () => resolveAssetUrl(category.backgroundUrl || category.imageUrl),
    [category.backgroundUrl, category.imageUrl],
  );
  const iconURI = useMemo(() => resolveAssetUrl(category.iconUrl), [category.iconUrl]);

  const showBg = !!bgURI && !bgFailed;
  const showIcon = !!iconURI && !iconFailed;

  return (
    <PressableFeedback
      feedbackType="scale"
      pressScale={0.95}
      onPress={handlePress}
      style={[styles.container, variant === 'grid' && styles.containerGrid]}>
      <View style={styles.categoryItemContainer}>
        {showBg ? (
          <ImageBackground
            source={{uri: bgURI}}
            style={styles.backgroundContainer}
            imageStyle={styles.backgroundImageStyle}
            resizeMode="cover"
            onError={() => setBgFailed(true)}>
            <View style={styles.mainContainer}>
              <Text style={[styles.secondaryTitle, {color: secondaryColor}]} numberOfLines={1}>
                {secondaryTitle}
              </Text>
              <Text style={[styles.primaryTitle, {color: primaryColor}]} numberOfLines={2}>
                {primaryTitle}
              </Text>
              <View style={[styles.icon, {backgroundColor: iconBgColor}]}>
                {showIcon ? (
                  <Image
                    source={{uri: iconURI}}
                    style={styles.iconImage}
                    resizeMode="contain"
                    onError={() => setIconFailed(true)}
                  />
                ) : (
                  <MCI name="leaf" size={Math.round(ICON_SIZE * 0.52)} color={colors.white} />
                )}
              </View>
            </View>
          </ImageBackground>
        ) : (
          // Fallback when bg image fails: solid surface background
          <View style={[styles.backgroundContainer, styles.backgroundFallback]}>
            <View style={styles.mainContainer}>
              <Text style={[styles.secondaryTitle, {color: secondaryColor}]} numberOfLines={1}>
                {secondaryTitle}
              </Text>
              <Text style={[styles.primaryTitle, {color: primaryColor}]} numberOfLines={2}>
                {primaryTitle}
              </Text>
              <View style={[styles.icon, {backgroundColor: iconBgColor}]}>
                <MCI name="leaf" size={Math.round(ICON_SIZE * 0.52)} color={colors.white} />
              </View>
            </View>
          </View>
        )}
      </View>
    </PressableFeedback>
  );
};

export const HOME_CATEGORY_CARD = {
  CARD_WIDTH,
  CARD_HEIGHT,
  ITEM_SPACING: MARGIN_RIGHT,
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      marginRight: isRTL ? 0 : MARGIN_RIGHT,
      marginLeft: isRTL ? MARGIN_RIGHT : 0,
      marginBottom: MARGIN_BOTTOM,
    },
    containerGrid: {
      marginRight: 0,
      marginLeft: 0,
      marginBottom: MARGIN_BOTTOM,
    },
    categoryItemContainer: {
      width: '100%',
      height: '100%',
    },
    backgroundContainer: {
      flex: 1,
      justifyContent: 'center',
    },
    backgroundFallback: {
      backgroundColor: theme.name === 'dark' ? palette.card : palette.surface,
      borderRadius: RADIUS,
      borderWidth: 1,
      borderColor: palette.border,
    },
    backgroundImageStyle: {
      borderRadius: RADIUS,
    },
    mainContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 6,
    },
    primaryTitle: {
      textTransform: 'uppercase',
      fontSize: 14,
      fontWeight: '700',
      marginBottom: Math.round(SCREEN_HEIGHT * 0.01),
      textAlign: 'center',
    },
    secondaryTitle: {
      textTransform: 'uppercase',
      fontSize: 10,
      fontWeight: '500',
      textAlign: 'center',
    },
    icon: {
      width: ICON_SIZE,
      height: ICON_SIZE,
      borderRadius: Math.round(ICON_SIZE / 2),
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconImage: {
      width: Math.round(ICON_SIZE * 0.55),
      height: Math.round(ICON_SIZE * 0.55),
      tintColor: colors.white,
    },
  });
};

export default HomeCategoryCard;


