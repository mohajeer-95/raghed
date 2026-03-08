import React, {useEffect} from 'react';
import {View, StyleSheet, TouchableOpacity, Platform} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withSpring,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import Feather from 'react-native-vector-icons/Feather';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';

interface FocusGuidanceProps {
  /**
   * Whether to show the guidance overlay
   */
  isActive: boolean;
  /**
   * The element to highlight (should be wrapped in Animated.View with ref)
   */
  targetElement?: React.ReactNode;
  /**
   * Arrow indicator configuration
   */
  arrowConfig?: {
    position?: 'top' | 'bottom' | 'left' | 'right';
    color?: string;
    size?: number;
  };
  /**
   * Overlay dimming opacity (0-1)
   */
  dimOpacity?: number;
  /**
   * Content opacity when dimmed (0-1)
   */
  contentOpacity?: number;
  /**
   * Callback when user taps on dimmed area
   */
  onOverlayPress?: () => void;
  /**
   * Animation duration in ms
   */
  animationDuration?: number;
  /**
   * Custom highlight style
   */
  highlightStyle?: any;
  /**
   * Children to be dimmed
   */
  children: React.ReactNode;
}

/**
 * FocusGuidance Component
 * 
 * A reusable pattern for guiding user attention to a specific element
 * by dimming everything else and highlighting the target.
 * 
 * Usage:
 * ```tsx
 * <FocusGuidance
 *   isActive={!hasAddress}
 *   arrowConfig={{ position: 'bottom', color: '#FF9500' }}
 *   onOverlayPress={() => handleNudge()}
 * >
 *   <YourContent />
 * </FocusGuidance>
 * ```
 */
const FocusGuidance: React.FC<FocusGuidanceProps> = ({
  isActive,
  targetElement,
  arrowConfig = {
    position: 'bottom',
    color: '#FF9500',
    size: 24,
  },
  dimOpacity = 0.15,
  contentOpacity = 0.65,
  onOverlayPress,
  animationDuration = 400,
  highlightStyle,
  children,
}) => {
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const palette = theme.colors;

  // Animation shared values
  const overlayOpacity = useSharedValue(0);
  const contentDimOpacity = useSharedValue(1);
  const arrowPulse = useSharedValue(0);
  const highlightPulse = useSharedValue(0);
  const nudgeValue = useSharedValue(0);

  // Start/stop animations based on isActive
  useEffect(() => {
    if (isActive) {
      overlayOpacity.value = withTiming(1, {
        duration: animationDuration,
        easing: Easing.out(Easing.cubic),
      });
      contentDimOpacity.value = withTiming(contentOpacity, {
        duration: animationDuration,
        easing: Easing.out(Easing.cubic),
      });
      highlightPulse.value = withRepeat(
        withSequence(
          withTiming(1, {duration: 1200, easing: Easing.inOut(Easing.ease)}),
          withTiming(0.5, {duration: 1200, easing: Easing.inOut(Easing.ease)}),
        ),
        -1,
        true,
      );
      arrowPulse.value = withRepeat(
        withSequence(
          withTiming(1, {duration: 1000, easing: Easing.inOut(Easing.ease)}),
          withTiming(0.3, {duration: 1000, easing: Easing.inOut(Easing.ease)}),
        ),
        -1,
        true,
      );
    } else {
      overlayOpacity.value = withTiming(0, {
        duration: animationDuration * 0.75,
        easing: Easing.in(Easing.cubic),
      });
      contentDimOpacity.value = withTiming(1, {
        duration: animationDuration * 0.75,
        easing: Easing.in(Easing.cubic),
      });
      highlightPulse.value = withTiming(0, {duration: 300});
      arrowPulse.value = withTiming(0, {duration: 300});
    }
  }, [
    isActive,
    animationDuration,
    contentOpacity,
    overlayOpacity,
    contentDimOpacity,
    highlightPulse,
    arrowPulse,
  ]);

  // Handle overlay press with nudge animation
  const handleOverlayPress = () => {
    if (onOverlayPress) {
      onOverlayPress();
    }
    // Trigger nudge animation
    nudgeValue.value = withSequence(
      withSpring(1, {damping: 8, stiffness: 200}),
      withSpring(0, {damping: 10, stiffness: 150}),
    );
  };

  // Overlay dimming style
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  // Content dimming style
  const contentStyle = useAnimatedStyle(() => ({
    opacity: contentDimOpacity.value,
  }));

  // Arrow animation style
  const arrowStyle = useAnimatedStyle(() => {
    const pulse = arrowPulse.value;
    let translateX = 0;
    let translateY = 0;

    switch (arrowConfig.position) {
      case 'top':
        translateY = interpolate(pulse, [0, 1], [0, -6]);
        break;
      case 'bottom':
        translateY = interpolate(pulse, [0, 1], [0, 6]);
        break;
      case 'left':
        translateX = interpolate(pulse, [0, 1], [0, isRTL ? 6 : -6]);
        break;
      case 'right':
        translateX = interpolate(pulse, [0, 1], [0, isRTL ? -6 : 6]);
        break;
    }

    const opacity = interpolate(pulse, [0, 0.5, 1], [0.5, 1, 0.5]);

    return {
      opacity,
      transform: [{translateX}, {translateY}],
    };
  });

  // Highlight pulse style (for target element)
  const highlightAnimatedStyle = useAnimatedStyle(() => {
    const pulse = highlightPulse.value + nudgeValue.value * 0.3;
    const scale = 1 + 0.015 * pulse;
    const borderOpacity = 0.4 + 0.5 * pulse;
    const glowIntensity = 0.2 + 0.3 * pulse;

    return {
      transform: [{scale}],
      borderWidth: isActive ? 2 : 0,
      borderColor: isActive
        ? `rgba(27, 94, 32, ${borderOpacity})`
        : 'transparent',
      shadowColor: palette.primary,
      shadowOpacity: glowIntensity,
      shadowOffset: {width: 0, height: 6},
      shadowRadius: 16,
      elevation: isActive ? 8 : 0,
      ...highlightStyle,
    };
  });

  // Get arrow icon name based on position
  const getArrowIcon = () => {
    switch (arrowConfig.position) {
      case 'top':
        return 'arrow-up';
      case 'bottom':
        return 'arrow-down';
      case 'left':
        return isRTL ? 'arrow-right' : 'arrow-left';
      case 'right':
        return isRTL ? 'arrow-left' : 'arrow-right';
      default:
        return 'arrow-down';
    }
  };

  // Get arrow position style
  const getArrowPositionStyle = () => {
    const baseStyle: any = {
      position: 'absolute',
      alignSelf: 'center',
      backgroundColor: '#FFFFFF',
      borderRadius: 20,
      padding: 10,
      borderWidth: 2,
      borderColor: arrowConfig.color || '#FF9500',
      shadowColor: arrowConfig.color || '#FF9500',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.4,
      shadowRadius: 10,
      elevation: 8,
      zIndex: 100,
    };

    switch (arrowConfig.position) {
      case 'top':
        return {...baseStyle, bottom: '100%', marginBottom: 10};
      case 'bottom':
        return {...baseStyle, top: '100%', marginTop: 10};
      case 'left':
        return {
          ...baseStyle,
          right: isRTL ? undefined : '100%',
          left: isRTL ? '100%' : undefined,
          marginRight: isRTL ? undefined : 10,
          marginLeft: isRTL ? 10 : undefined,
          top: '50%',
          marginTop: -20,
        };
      case 'right':
        return {
          ...baseStyle,
          left: isRTL ? undefined : '100%',
          right: isRTL ? '100%' : undefined,
          marginLeft: isRTL ? undefined : 10,
          marginRight: isRTL ? 10 : undefined,
          top: '50%',
          marginTop: -20,
        };
      default:
        return {...baseStyle, top: '100%', marginTop: 10};
    }
  };

  return (
    <View style={styles.container}>
      {/* Dimmed content */}
      <Animated.View style={[styles.contentWrapper, contentStyle]}>
        {children}
      </Animated.View>

      {/* Overlay with dimming */}
      {isActive && (
        <TouchableOpacity
          activeOpacity={1}
          onPress={handleOverlayPress}
          style={styles.overlayTouchable}>
          <Animated.View
            style={[
              styles.overlayDim,
              {backgroundColor: `rgba(0, 0, 0, ${dimOpacity})`},
              overlayStyle,
            ]}
          />
        </TouchableOpacity>
      )}

      {/* Target element with highlight */}
      {targetElement && (
        <Animated.View style={[styles.targetWrapper, highlightAnimatedStyle]}>
          {targetElement}
          {/* Arrow indicator */}
          {isActive && (
            <Animated.View style={[getArrowPositionStyle(), arrowStyle]}>
              <Feather
                name={getArrowIcon()}
                size={arrowConfig.size || 24}
                color={arrowConfig.color || '#FF9500'}
              />
            </Animated.View>
          )}
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  contentWrapper: {
    flex: 1,
  },
  overlayTouchable: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 10,
  },
  overlayDim: {
    flex: 1,
  },
  targetWrapper: {
    position: 'relative',
    zIndex: 20,
    borderRadius: 12,
    padding: 2,
  },
});

export default FocusGuidance;

