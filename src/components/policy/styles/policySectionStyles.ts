import {StyleSheet} from 'react-native';
import type {AppTheme} from '../../../theme/themes';

export const createPolicySectionStyles = (theme: AppTheme, isRTL: boolean) => {
  const {colors} = theme;
  return StyleSheet.create({
    wrapper: {
      paddingBottom: 4,
    },
    title: {
      fontSize: 17,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 10,
      lineHeight: 24,
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },
    paragraph: {
      fontSize: 15,
      lineHeight: 24,
      color: colors.textSecondary,
      marginBottom: 10,
      textAlign: isRTL ? 'right' : 'left',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },
    separator: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: colors.border,
      marginVertical: 18,
    },
  });
};
