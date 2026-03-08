import React, {useMemo} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import {BottomTabBarProps} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {useCart} from '../../context/CartContext';
import colors from '../../theme/colors';

interface TabIconProps {
  name: string;
  color: string;
  size: number;
  isActive: boolean;
  isCart?: boolean;
}

const TabIcon: React.FC<TabIconProps> = React.memo(
  ({name, color, size, isActive, isCart}) => {
    const scale = useSharedValue(1);

    React.useEffect(() => {
      if (isActive) {
        scale.value = withSpring(1.05, {
          damping: 15,
          stiffness: 150,
        });
      } else {
        scale.value = withSpring(1, {
          damping: 15,
          stiffness: 150,
        });
      }
    }, [isActive, scale]);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [{scale: scale.value}],
    }));

    const iconSize = isCart ? size + 2 : size; // Slightly larger for cart

    return (
      <Animated.View style={animatedStyle}>
        <Icon name={name} size={iconSize} color={color} />
      </Animated.View>
    );
  },
);

TabIcon.displayName = 'TabIcon';

interface BadgeProps {
  count: number;
  isRTL: boolean;
  badgeStyle: any;
  badgeTextStyle: any;
}

const Badge: React.FC<BadgeProps> = React.memo(({count, isRTL, badgeStyle, badgeTextStyle}) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    if (count > 0) {
      scale.value = withSpring(1, {
        damping: 12,
        stiffness: 200,
      });
      opacity.value = withTiming(1, {duration: 200});
    } else {
      scale.value = withTiming(0, {duration: 150});
      opacity.value = withTiming(0, {duration: 150});
    }
  }, [count, scale, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
    opacity: opacity.value,
  }));

  if (count === 0) {
    return null;
  }

  const badgeText = count > 99 ? '99+' : String(count);

  return (
    <Animated.View
      style={[
        badgeStyle,
        {
          [isRTL ? 'left' : 'right']: -6,
          top: -4,
        },
        animatedStyle,
      ]}>
      <Text style={badgeTextStyle}>{badgeText}</Text>
    </Animated.View>
  );
});

Badge.displayName = 'Badge';

const LuxuryTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const {cartItemCount} = useCart();
  const insets = useSafeAreaInsets();
  const palette = theme.colors;

  const styles = useMemo(() => createStyles(palette, isRTL, insets.bottom), [
    palette,
    isRTL,
    insets.bottom,
  ]);

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        {state.routes.map((route, index) => {
          const {options} = descriptors[route.key];
          const label =
            options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : route.name;

          const isFocused = state.index === index;
          const isCart = route.name === 'CartTab';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          // Get icon name from options or use defaults
          let iconName = 'circle';
          if (route.name === 'HomeTab') {
            iconName = 'home';
          } else if (route.name === 'CategoriesTab') {
            iconName = 'category';
          } else if (route.name === 'FavoritesTab') {
            iconName = 'favorite';
          } else if (route.name === 'CartTab') {
            iconName = 'shopping-cart';
          } else if (route.name === 'ProfileTab') {
            iconName = 'person';
          }

          const activeColor = palette.primary;
          const inactiveColor = palette.textSecondary;
          const color = isFocused ? activeColor : inactiveColor;

          // Cart tab gets subtle background highlight when active
          const hasCartHighlight = isCart && isFocused;

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? {selected: true} : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              testID={options.tabBarTestID}
              onPress={onPress}
              onLongPress={onLongPress}
              style={[
                styles.tab,
                hasCartHighlight && styles.cartTabActive,
                isRTL && styles.tabRTL,
              ]}
              activeOpacity={0.7}
              // Instant feedback - trigger before navigation
              delayPressIn={0}>
              <View style={styles.tabContent}>
                <View style={styles.iconContainer}>
                  <TabIcon
                    name={iconName}
                    color={color}
                    size={24}
                    isActive={isFocused}
                    isCart={isCart}
                  />
                  {isCart && (
                    <Badge
                      count={cartItemCount}
                      isRTL={isRTL}
                      badgeStyle={styles.badge}
                      badgeTextStyle={styles.badgeText}
                    />
                  )}
                </View>
                <Text
                  style={[
                    styles.label,
                    isFocused && styles.labelActive,
                    isCart && isFocused && styles.cartLabelActive,
                  ]}
                  numberOfLines={1}>
                  {String(label)}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const createStyles = (
  palette: any,
  isRTL: boolean,
  bottomInset: number,
) =>
  StyleSheet.create({
    container: {
      // Important: fill the iOS bottom safe-area with the same color as the tab bar,
      // otherwise you see a "different" strip under the tab bar.
      backgroundColor: palette.surface,
      paddingBottom: bottomInset,
      ...Platform.select({
        ios: {
          shadowColor: colors.shadowDark,
          shadowOffset: {width: 0, height: -4},
          shadowOpacity: 0.1,
          shadowRadius: 12,
        },
        android: {
          // No elevation on container - shadow is on tabBar
        },
      }),
    },
    tabBar: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      backgroundColor: palette.surface,
      borderTopWidth: 1,
      borderTopColor: palette.border || colors.inputBorder,
      paddingTop: 8,
      paddingBottom: 4,
      paddingHorizontal: 8,
      minHeight: 70,
      alignItems: 'center',
      justifyContent: 'space-around',
    },
    tab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 4,
      borderRadius: 12,
    },
    tabRTL: {
      // RTL handled by parent flexDirection
    },
    tabContent: {
      alignItems: 'center',
      justifyContent: 'center',
    },
    iconContainer: {
      position: 'relative',
      marginBottom: 4,
    },
    badge: {
      position: 'absolute',
      backgroundColor: palette.primary || colors.primary,
      borderRadius: 10,
      minWidth: 20,
      height: 20,
      paddingHorizontal: 6,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: palette.surface || colors.white,
    },
    badgeText: {
      color: colors.white,
      fontSize: 11,
      fontWeight: '700',
      textAlign: 'center',
    },
    label: {
      fontSize: 11,
      fontWeight: '500',
      color: palette.textSecondary || colors.textSecondary,
      marginTop: 2,
    },
    labelActive: {
      color: palette.primary || colors.primary,
      fontWeight: '600',
    },
    cartTabActive: {
      backgroundColor: palette.backgroundBlue || colors.backgroundBlue,
    },
    cartLabelActive: {
      fontWeight: '700',
    },
  });

export default LuxuryTabBar;

