import {Platform} from 'react-native';

/**
 * Navigation Transition Configuration
 * Provides consistent, smooth transitions across the app
 */

// Transition duration: 200-280ms as per requirements
export const TRANSITION_DURATION = 250;
export const BACK_TRANSITION_DURATION = 200; // Slightly faster for back navigation

// Slide distance: 8-12px as per requirements
export const SLIDE_DISTANCE = 10;

/**
 * Screen options with smooth transitions
 * For Native Stack Navigator (used in this app)
 */
export const defaultScreenOptions = {
  // Smooth slide animation (fade + slide is default for native stack)
  animation: 'slide_from_right' as const,
  animationDuration: TRANSITION_DURATION,
  // Optimize for performance
  gestureEnabled: Platform.OS === 'ios',
  // Prevent unnecessary re-renders
  freezeOnBlur: false,
  unmountOnBlur: false,
};

/**
 * Modal screen options (for modals/overlays)
 */
export const modalScreenOptions = {
  ...defaultScreenOptions,
  presentation: 'modal' as const,
  animation: 'slide_from_bottom' as const,
};

/**
 * Tab screen options (preserve state, no transition)
 */
export const tabScreenOptions = {
  // Tabs should preserve state and not animate
  unmountOnBlur: false,
  freezeOnBlur: false,
  // Prevent re-mounting when switching tabs
  lazy: false,
};

