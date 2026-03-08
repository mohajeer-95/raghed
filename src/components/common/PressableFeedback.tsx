import React from 'react';
import {TouchableOpacity, TouchableOpacityProps, StyleSheet, ViewStyle} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

export interface PressableFeedbackProps extends Omit<TouchableOpacityProps, 'style'> {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  /**
   * Feedback type: 'opacity' (default) or 'scale'
   * - opacity: Changes opacity on press (0.97)
   * - scale: Scales down on press (0.97)
   */
  feedbackType?: 'opacity' | 'scale';
  /**
   * Scale value when pressed (only for scale feedback)
   * @default 0.97
   */
  pressScale?: number;
  /**
   * Opacity value when pressed (only for opacity feedback)
   * @default 0.97
   */
  pressOpacity?: number;
  /**
   * Disable feedback animation
   * @default false
   */
  disableFeedback?: boolean;
}

/**
 * PressableFeedback Component
 * Provides instant visual feedback on press with smooth animations.
 * Use this instead of TouchableOpacity for better UX.
 */
const PressableFeedback: React.FC<PressableFeedbackProps> = ({
  children,
  style,
  feedbackType = 'opacity',
  pressScale = 0.97,
  pressOpacity = 0.97,
  disableFeedback = false,
  onPressIn,
  onPressOut,
  disabled,
  ...props
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    if (disableFeedback || disabled) {
      return {};
    }

    if (feedbackType === 'scale') {
      return {
        transform: [{scale: scale.value}],
      };
    } else {
      return {
        opacity: opacity.value,
      };
    }
  });

  const handlePressIn = (e: any) => {
    if (!disableFeedback && !disabled) {
      if (feedbackType === 'scale') {
        scale.value = withSpring(pressScale, {
          damping: 15,
          stiffness: 200,
        });
      } else {
        opacity.value = withTiming(pressOpacity, {
          duration: 100,
        });
      }
    }
    onPressIn?.(e);
  };

  const handlePressOut = (e: any) => {
    if (!disableFeedback && !disabled) {
      if (feedbackType === 'scale') {
        scale.value = withSpring(1, {
          damping: 15,
          stiffness: 200,
        });
      } else {
        opacity.value = withTiming(1, {
          duration: 150,
        });
      }
    }
    onPressOut?.(e);
  };

  return (
    <AnimatedTouchableOpacity
      {...props}
      style={[style, animatedStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      activeOpacity={disableFeedback ? 1 : 1} // We handle opacity ourselves
    >
      {children}
    </AnimatedTouchableOpacity>
  );
};

export default PressableFeedback;

