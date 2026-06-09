import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  Text,
  Animated,
  ImageBackground,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import colors from '../../theme/colors';
import {Banner} from '../../data/mockEcommerceData';

interface BannerCarouselProps {
  banners: Banner[];
  onBannerPress?: (bannerId: string) => void;
  autoSlideInterval?: number; // in milliseconds
}

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const SPACING = 12;
const BANNER_WIDTH = Math.round(SCREEN_WIDTH * 0.86);
const BANNER_HEIGHT = Math.round(BANNER_WIDTH * 0.52);
const ITEM_SIZE = BANNER_WIDTH + SPACING;
const SIDE_PADDING = Math.max(16, Math.round((SCREEN_WIDTH - BANNER_WIDTH) / 2));

const BannerCarousel: React.FC<BannerCarouselProps> = ({
  banners,
  onBannerPress,
  autoSlideInterval = 3000,
}) => {
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = React.useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);
  const listRef = useRef<Animated.FlatList<Banner>>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (banners.length <= 1) return;

    // Auto-slide functionality
    const startAutoSlide = () => {
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prev => {
          const nextIndex = (prev + 1) % banners.length;
          listRef.current?.scrollToOffset({
            offset: nextIndex * ITEM_SIZE,
            animated: true,
          });
          return nextIndex;
        });
      }, autoSlideInterval);
    };

    startAutoSlide();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [banners.length, autoSlideInterval]);

  const handleBannerPress = (banner: Banner) => {
    console.log('banner', banner);
    onBannerPress?.(banner.id);
  };

  if (banners.length === 0) {
    return null;
  }

  const renderItem = useMemo(
    () =>
      ({item, index}: {item: Banner; index: number}) => {
        const inputRange = [
          (index - 1) * ITEM_SIZE,
          index * ITEM_SIZE,
          (index + 1) * ITEM_SIZE,
        ];

        const scale = scrollX.interpolate({
          inputRange,
          outputRange: [0.96, 1, 0.96],
          extrapolate: 'clamp',
        });

        const title = item.title?.trim() || 'Rageed';
        const subtitle = item.subtitle?.trim() || 'Shop fresh deals today';

        return (
          <Animated.View
            style={[
              styles.bannerOuter,
              {transform: [{scale}]},
              isRTL && styles.bannerOuterRTL,
            ]}>
            <TouchableOpacity
              activeOpacity={0.92}
              onPress={() => handleBannerPress(item)}
              style={styles.bannerContainer}>
              <ImageBackground
                source={{uri: item.imageUrl}}
                style={styles.bannerImage}
                imageStyle={styles.bannerImageStyle}
                resizeMode="cover">
                {/* Bottom gradient for readable text */}
                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.72)']}
                  locations={[0, 0.6, 1]}
                  style={styles.textGradient}>
                  <Text
                    style={[styles.bannerTitle, isRTL && styles.bannerTitleRTL]}
                    numberOfLines={1}>
                    {title}
                  </Text>
                  <Text
                    style={[styles.bannerSubtitle, isRTL && styles.bannerSubtitleRTL]}
                    numberOfLines={1}>
                    {subtitle}
                  </Text>
                </LinearGradient>
              </ImageBackground>
            </TouchableOpacity>
          </Animated.View>
        );
      },
    [handleBannerPress, isRTL, scrollX, styles],
  );

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={listRef}
        data={banners}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_SIZE}
        decelerationRate="fast"
        bounces={false}
        contentContainerStyle={styles.listContent}
        onMomentumScrollEnd={e => {
          const offsetX = e.nativeEvent.contentOffset.x;
          const next = Math.round(offsetX / ITEM_SIZE);
          setCurrentIndex(Math.max(0, Math.min(next, banners.length - 1)));
        }}
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {x: scrollX}}}],
          {useNativeDriver: true},
        )}
        scrollEventThrottle={16}
        getItemLayout={(_, index) => ({
          length: ITEM_SIZE,
          offset: ITEM_SIZE * index,
          index,
        })}
      />

      {/* Pagination Dots */}
      {banners.length > 1 && (
        <View style={styles.paginationContainer}>
          {banners.map((_, index) => {
            const inputRange = [
              (index - 1) * ITEM_SIZE,
              index * ITEM_SIZE,
              (index + 1) * ITEM_SIZE,
            ];

            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.35, 1, 0.35],
              extrapolate: 'clamp',
            });

            // Native driver can't animate layout props like width.
            // Use scaleX to achieve the same "active dot expands" feel.
            const scaleX = scrollX.interpolate({
              inputRange,
              outputRange: [1, 2.75, 1],
              extrapolate: 'clamp',
            });

            return (
              <Animated.View
                key={index}
                style={[
                  styles.paginationDot,
                  {
                    opacity,
                    backgroundColor: palette.primary,
                    transform: [{scaleX}],
                  },
                ]}
              />
            );
          })}
        </View>
      )}
    </View>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      marginBottom: 24,
      marginTop: 15,
    },
    listContent: {
      paddingHorizontal: SIDE_PADDING - SPACING / 2,
    },
    bannerOuter: {
      width: BANNER_WIDTH,
      marginHorizontal: SPACING / 2,
    },
    bannerOuterRTL: {
      // no-op; keep for future RTL adjustments if needed
    },
    bannerContainer: {
      height: BANNER_HEIGHT,
      borderRadius: 18,
      overflow: 'hidden',
      backgroundColor: palette.card,
      borderWidth: 1,
      borderColor: palette.border,
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 10},
      shadowOpacity: theme.name === 'dark' ? 0.35 : 0.12,
      shadowRadius: 14,
      elevation: 6,
    },
    bannerImage: {
      flex: 1,
      justifyContent: 'flex-end',
    },
    bannerImageStyle: {
      // keeps the subject centered visually
      resizeMode: 'cover',
    },
    textGradient: {
      paddingHorizontal: 16,
      paddingTop: 18,
      paddingBottom: 14,
    },
    bannerTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.white,
      marginBottom: 4,
      textAlign: isRTL ? 'right' : 'left',
    },
    bannerTitleRTL: {
      textAlign: 'right',
    },
    bannerSubtitle: {
      fontSize: 13,
      color: colors.white,
      opacity: 0.92,
      textAlign: isRTL ? 'right' : 'left',
    },
    bannerSubtitleRTL: {
      textAlign: 'right',
    },
    paginationContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 12,
      gap: 8,
    },
    paginationDot: {
      height: 8,
      borderRadius: 4,
      backgroundColor: palette.primary,
    },
  });
};

export default BannerCarousel;
