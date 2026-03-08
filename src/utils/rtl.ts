import {I18nManager, StyleSheet, ViewStyle, TextStyle, ImageStyle} from 'react-native';
import {useLanguage} from '../context/LanguageContext';

/**
 * Get RTL-aware flex direction
 */
export const getFlexDirection = (): 'row' | 'row-reverse' => {
  return I18nManager.isRTL ? 'row-reverse' : 'row';
};

/**
 * Get RTL-aware text alignment
 */
export const getTextAlign = (): 'left' | 'right' => {
  return I18nManager.isRTL ? 'right' : 'left';
};

/**
 * Get RTL-aware text alignment (auto)
 */
export const getTextAlignAuto = (): 'auto' => {
  return 'auto';
};

/**
 * Flip horizontal values for RTL
 * @param left - Left value
 * @param right - Right value
 * @returns Object with left/right flipped if RTL
 */
export const flipHorizontal = <T,>(left: T, right: T): {left: T; right: T} => {
  if (I18nManager.isRTL) {
    return {left: right, right: left};
  }
  return {left, right};
};

/**
 * Get RTL-aware padding/margin
 */
export const getHorizontalPadding = (value: number) => {
  return I18nManager.isRTL
    ? {paddingRight: value, paddingLeft: 0}
    : {paddingLeft: value, paddingRight: 0};
};

export const getHorizontalMargin = (value: number) => {
  return I18nManager.isRTL
    ? {marginRight: value, marginLeft: 0}
    : {marginLeft: value, marginRight: 0};
};

/**
 * RTL-aware style helper
 * Flips left/right properties based on RTL state
 */
export const rtlStyle = <T extends ViewStyle | TextStyle | ImageStyle>(
  style: T,
): T => {
  if (!I18nManager.isRTL) {
    return style;
  }

  const flipped: any = {...style};

  // Flip padding
  if ('paddingLeft' in style || 'paddingRight' in style) {
    const pl = flipped.paddingLeft;
    const pr = flipped.paddingRight;
    flipped.paddingLeft = pr;
    flipped.paddingRight = pl;
  }

  // Flip margin
  if ('marginLeft' in style || 'marginRight' in style) {
    const ml = flipped.marginLeft;
    const mr = flipped.marginRight;
    flipped.marginLeft = mr;
    flipped.marginRight = ml;
  }

  // Flip text alignment
  if ('textAlign' in style) {
    if (style.textAlign === 'left') {
      flipped.textAlign = 'right';
    } else if (style.textAlign === 'right') {
      flipped.textAlign = 'left';
    }
  }

  return flipped as T;
};

/**
 * Hook to get RTL-aware styles
 */
export const useRTL = () => {
  const {isRTL} = useLanguage();

  return {
    isRTL,
    flexDirection: isRTL ? 'row-reverse' : 'row',
    textAlign: isRTL ? 'right' : 'left',
    textAlignAuto: 'auto' as const,
    flip: <T,>(left: T, right: T) => (isRTL ? right : left),
  };
};

/**
 * Create RTL-aware StyleSheet
 */
export const createRTLStyles = <T extends Record<string, any>>(
  styles: T,
): T => {
  if (!I18nManager.isRTL) {
    return StyleSheet.create(styles);
  }

  const flipped: any = {};

  Object.keys(styles).forEach(key => {
    flipped[key] = rtlStyle(styles[key]);
  });

  return StyleSheet.create(flipped);
};
