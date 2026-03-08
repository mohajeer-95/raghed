import React, {memo} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {useCurrency} from '../../hooks/useCurrency';
import {AppTheme} from '../../theme/themes';
import colors from '../../theme/colors';

type CartSummaryProps = {
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
};

const Row = ({
  label,
  value,
  bold,
  isRTL,
}: {
  label: string;
  value: string;
  bold?: boolean;
  isRTL: boolean;
}) => {
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = createStyles(theme, isRTL);
  return (
    <View style={[styles.row, isRTL && styles.rowRTL]}>
      <Text style={[styles.label, {color: palette.textSecondary}]} textAlign={isRTL ? 'right' : 'left'}>
        {label}
      </Text>
      <Text
        style={[
          styles.value,
          {color: palette.text},
          bold && {fontWeight: '700', fontSize: 18},
        ]}
        textAlign={isRTL ? 'left' : 'right'}>
        {value}
      </Text>
    </View>
  );
};

const CartSummaryComponent: React.FC<CartSummaryProps> = ({
  subtotal,
  deliveryFee,
  discount,
  total,
}) => {
  const {t} = useTranslation();
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;
  const styles = createStyles(theme, isRTL);

  const formatPrice = (price: number) => {
    return formatFromSar(price);
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          shadowColor: palette.shadow,
        },
      ]}>
      <Text style={[styles.title, {color: palette.text}]} textAlign={isRTL ? 'right' : 'left'}>
        {t('cart.summary.title')}
      </Text>
      <Row
        label={t('cart.summary.subtotal')}
        value={formatPrice(subtotal)}
        isRTL={isRTL}
      />
      <Row
        label={t('cart.summary.delivery')}
        value={formatPrice(deliveryFee)}
        isRTL={isRTL}
      />
      <Row
        label={t('cart.summary.discount')}
        value={`-${formatPrice(discount)}`}
        isRTL={isRTL}
      />
      <View style={styles.divider} />
      <Row
        label={t('cart.summary.total')}
        value={formatPrice(total)}
        bold
        isRTL={isRTL}
      />
    </View>
  );
};

export const CartSummary = memo(CartSummaryComponent);

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    card: {
      borderWidth: 1,
      borderRadius: 16,
      padding: 20,
      shadowOffset: {width: 0, height: 6},
      shadowOpacity: 0.08,
      shadowRadius: 10,
      elevation: 4,
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 16,
      letterSpacing: 0.3,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    rowRTL: {
      flexDirection: 'row-reverse',
    },
    label: {
      fontSize: 15,
      fontWeight: '600',
    },
    value: {
      fontSize: 15,
      fontWeight: '600',
    },
    divider: {
      height: 1,
      marginVertical: 12,
      opacity: 0.3,
      backgroundColor: colors.grayLight,
    },
  });
};
