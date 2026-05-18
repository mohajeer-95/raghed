import {StyleSheet} from 'react-native';
import type {AppTheme} from '../../../theme/themes';

export const createPolicyDocumentLayoutStyles = (
  theme: AppTheme,
  isRTL: boolean,
  safeBottomInset: number,
) => {
  const {colors} = theme;
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: colors.border,
      backgroundColor: colors.surface,
    },
    backButton: {
      padding: 4,
      minWidth: 40,
    },
    headerTitle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
      marginHorizontal: 8,
      letterSpacing: 0.2,
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },
    headerSpacer: {
      minWidth: 40,
    },
    scroll: {
      flex: 1,
    },
    scrollInner: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 40 + safeBottomInset,
    },
    loadingBox: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingCaption: {
      marginTop: 12,
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },
    footer: {
      marginTop: 28,
      fontSize: 13,
      fontWeight: '600',
      color: colors.muted,
      textAlign: 'center',
      writingDirection: isRTL ? 'rtl' : 'ltr',
    },
  });
};
