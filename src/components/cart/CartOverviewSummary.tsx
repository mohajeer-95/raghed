import React, {memo, useMemo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {useCurrency} from '../../hooks/useCurrency';
import {AppTheme} from '../../theme/themes';

export type CartOverviewSummaryProps = {
  subtotal: number;
  deliveryFee: number;
  discount?: number;
  total: number;
};

const CartOverviewSummaryComponent: React.FC<CartOverviewSummaryProps> = ({
  subtotal,
  deliveryFee,
  discount = 0,
  total,
}) => {
  const {t} = useTranslation();
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const Row = ({label, value, valueColor}: {label: string; value: string; valueColor?: string}) => (
    <View style={[styles.row, isRTL && styles.rowRTL]}>
      <Text style={[styles.label, {color: palette.textSecondary}]}>{label}</Text>
      <Text style={[styles.value, {color: valueColor || palette.text}]}>{value}</Text>
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: palette.surface, borderTopColor: palette.border},
      ]}>
      <Row label={t('cart.summary.subtotal')} value={formatFromSar(subtotal)} />
      <Row label={t('cart.summary.delivery')} value={formatFromSar(deliveryFee)} />
      {discount > 0 && (
        <Row
          label={t('cart.summary.discount')}
          value={`-${formatFromSar(discount)}`}
          valueColor={palette.success}
        />
      )}
      <View style={[styles.divider, {backgroundColor: palette.border}]} />
      <View style={[styles.totalRow, isRTL && styles.totalRowRTL]}>
        <Text style={[styles.totalLabel, {color: palette.text}]}>{t('cart.summary.total')}</Text>
        <Text style={[styles.totalValue, {color: palette.text}]}>{formatFromSar(total)}</Text>
      </View>
    </View>
  );
};

export const CartOverviewSummary = memo(CartOverviewSummaryComponent);

const createStyles = (_theme: AppTheme, isRTL: boolean) =>
  StyleSheet.create({
    container: {
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 16,
      borderTopWidth: 1,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
    },
    rowRTL: {
      flexDirection: 'row-reverse',
    },
    label: {
      fontSize: 16,
      fontWeight: '500',
    },
    value: {
      fontSize: 16,
      fontWeight: '600',
    },
    divider: {
      height: 1,
      marginVertical: 10,
      opacity: 0.9,
    },
    totalRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 2,
    },
    totalRowRTL: {
      flexDirection: 'row-reverse',
    },
    totalLabel: {
      fontSize: 22,
      fontWeight: '900',
      letterSpacing: -0.2,
    },
    totalValue: {
      fontSize: 22,
      fontWeight: '900',
      letterSpacing: -0.2,
    },
  });


