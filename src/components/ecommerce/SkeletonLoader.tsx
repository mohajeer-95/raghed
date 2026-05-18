import React, {useEffect, useRef} from 'react';
import {View, StyleSheet, Animated, Dimensions} from 'react-native';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}) => {
  const {theme} = useTheme();
  const styles = createStyles(theme);
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [animatedValue]);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const BannerSkeleton: React.FC = () => {
  const {width: SCREEN_WIDTH} = Dimensions.get('window');
  const BANNER_WIDTH = SCREEN_WIDTH - 32;
  return (
    <View style={{paddingHorizontal: 16, marginBottom: 20}}>
      <SkeletonLoader width={BANNER_WIDTH} height={180} borderRadius={16} />
    </View>
  );
};

export const CategorySkeleton: React.FC = () => {
  return (
    <View style={{marginRight: 12}}>
      <SkeletonLoader width={120} height={150} borderRadius={16} />
    </View>
  );
};

export const ProductSkeleton: React.FC = () => {
  const {width: SCREEN_WIDTH} = Dimensions.get('window');
  const CARD_WIDTH = (SCREEN_WIDTH - 48) / 2;
  return (
    <View style={{marginBottom: 16}}>
      <SkeletonLoader width={CARD_WIDTH} height={220} borderRadius={16} />
    </View>
  );
};

export const CategoriesListSkeleton: React.FC = () => {
  return (
    <View style={{flexDirection: 'row', paddingHorizontal: 16}}>
      {[1, 2, 3, 4].map(i => (
        <CategorySkeleton key={i} />
      ))}
    </View>
  );
};

export const CategoriesGridSkeleton: React.FC = () => {
  const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');
  const CARD_WIDTH = Math.round(SCREEN_WIDTH * 0.29);
  const CARD_HEIGHT = Math.round(SCREEN_HEIGHT * 0.18);
  const GAP = Math.round(SCREEN_WIDTH * 0.03);

  return (
    <View
      style={{
        paddingHorizontal: 18,
        paddingTop: 18,
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: GAP,
      }}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => (
        <SkeletonLoader key={i} width={CARD_WIDTH} height={CARD_HEIGHT} borderRadius={12} />
      ))}
    </View>
  );
};

export const HomeCategoriesListSkeleton: React.FC = () => {
  // Compact home categories row skeletons
  const {width: SCREEN_WIDTH} = Dimensions.get('window');
  const {height: SCREEN_HEIGHT} = Dimensions.get('window');
  const CARD_WIDTH = Math.round(SCREEN_WIDTH * 0.29);
  const CARD_HEIGHT = Math.round(SCREEN_HEIGHT * 0.18);
  const SPACING = Math.round(SCREEN_WIDTH * 0.02);

  return (
    <View style={{flexDirection: 'row', paddingHorizontal: 16}}>
      {[1, 2, 3, 4, 5].map(i => (
        <View key={i} style={{marginRight: SPACING}}>
          <SkeletonLoader width={CARD_WIDTH} height={CARD_HEIGHT} borderRadius={16} />
        </View>
      ))}
    </View>
  );
};

export const ProductsGridSkeleton: React.FC = () => {
  return (
    <View
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 16,
        justifyContent: 'space-between',
      }}>
      {[1, 2, 3, 4].map(i => (
        <ProductSkeleton key={i} />
      ))}
    </View>
  );
};

export const HomeProductsGridSkeleton: React.FC = () => {
  const {width: SCREEN_WIDTH} = Dimensions.get('window');
  const GAP = 12;
  const PADDING = 16;
  const CARD_WIDTH = Math.floor((SCREEN_WIDTH - PADDING * 2 - GAP) / 2);
  const IMG_HEIGHT = Math.round(CARD_WIDTH * 0.72);
  const INNER = CARD_WIDTH - 20;

  const renderCard = (key: number) => (
    <View key={key} style={{width: CARD_WIDTH, marginBottom: 14}}>
      <View style={{borderRadius: 16, overflow: 'hidden'}}>
        <SkeletonLoader width={CARD_WIDTH} height={IMG_HEIGHT} borderRadius={0} />
        <View style={{paddingHorizontal: 10, paddingVertical: 10}}>
          <SkeletonLoader width={Math.round(INNER * 0.75)} height={13} borderRadius={6} />
          <View style={{height: 8}} />
          <SkeletonLoader width={Math.round(INNER * 0.5)} height={11} borderRadius={6} />
          <View style={{height: 12}} />
          <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
            <SkeletonLoader width={Math.round(INNER * 0.4)} height={16} borderRadius={6} />
            <SkeletonLoader width={32} height={32} borderRadius={16} />
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <View style={{paddingHorizontal: PADDING, paddingTop: 16}}>
      {[0, 1, 2].map(row => (
        <View key={row} style={{flexDirection: 'row', justifyContent: 'space-between'}}>
          {renderCard(row * 2)}
          {renderCard(row * 2 + 1)}
        </View>
      ))}
    </View>
  );
};

export const AddressListSkeleton: React.FC<{count?: number}> = ({count = 3}) => {
  return (
    <View style={{padding: 20}}>
      {Array.from({length: count}).map((_, idx) => (
        <View
          key={idx}
          style={{
            marginBottom: 12,
          }}>
          <View
            style={{
              borderRadius: 14,
              paddingHorizontal: 18,
              paddingTop: 16,
              paddingBottom: 14,
              borderWidth: 1,
              borderColor: 'rgba(0,0,0,0.08)',
            }}>
            {/* Header row: title + default pill */}
            <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 10}}>
              <SkeletonLoader width="55%" height={18} borderRadius={8} />
              <View style={{flex: 1}} />
              <SkeletonLoader width={76} height={22} borderRadius={999} />
            </View>

            {/* Address lines */}
            <SkeletonLoader width="92%" height={12} borderRadius={8} style={{marginBottom: 8}} />
            <SkeletonLoader width="70%" height={12} borderRadius={8} style={{marginBottom: 8}} />
            <SkeletonLoader width="45%" height={12} borderRadius={8} />

            {/* Actions */}
            <View style={{flexDirection: 'row', marginTop: 14}}>
              <SkeletonLoader width="48%" height={44} borderRadius={14} />
              <View style={{width: 14}} />
              <SkeletonLoader width="48%" height={44} borderRadius={14} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

export const CreditCardsListSkeleton: React.FC<{count?: number}> = ({count = 3}) => {
  return (
    <View style={{padding: 20}}>
      {Array.from({length: count}).map((_, idx) => (
        <View key={idx} style={{marginBottom: 16}}>
          <View
            style={{
              borderRadius: 12,
              padding: 16,
              borderWidth: 2,
              borderColor: 'rgba(0,0,0,0.06)',
              flexDirection: 'row',
              alignItems: 'center',
            }}>
            {/* Icon */}
            <SkeletonLoader width={24} height={24} borderRadius={6} />
            <View style={{width: 16}} />

            {/* Main info */}
            <View style={{flex: 1}}>
              <SkeletonLoader width="70%" height={14} borderRadius={8} style={{marginBottom: 8}} />
              <SkeletonLoader width="45%" height={12} borderRadius={8} style={{marginBottom: 8}} />
              <SkeletonLoader width="35%" height={12} borderRadius={8} />
            </View>

            {/* Right actions */}
            <View style={{width: 84, flexDirection: 'row', justifyContent: 'flex-end'}}>
              <SkeletonLoader width={24} height={24} borderRadius={12} />
              <View style={{width: 12}} />
              <SkeletonLoader width={24} height={24} borderRadius={12} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    skeleton: {
      backgroundColor: palette.border,
    },
  });
};

export default SkeletonLoader;
