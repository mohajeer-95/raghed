import React, {memo, useMemo} from 'react';
import {ActivityIndicator, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useQuery} from '@tanstack/react-query';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {addressService} from '../../services/address';

type DeliveryAddressPillProps = {
  onPress?: () => void;
  onPressEmpty?: () => void;
  onPressFilled?: () => void;
  title?: string;
  loadingText?: string;
  emptyText?: string;
};

/**
 * Compact delivery-address pill for the Home header.
 * - Fetches address list and picks default (default_address===1) or first item
 * - Shows title + one-line address summary
 */
const DeliveryAddressPill: React.FC<DeliveryAddressPillProps> = memo(
  ({
    onPress,
    onPressEmpty,
    onPressFilled,
    title,
    loadingText,
    emptyText,
  }) => {
    const {theme} = useTheme();
    const {isRTL} = useLanguage();
    const {t} = useTranslation();
    const palette = theme.colors;
    const styles = useMemo(() => createStyles(isRTL), [isRTL]);
    
    // Use translations as defaults, but allow props to override
    const displayTitle = title ?? t('deliveryAddressPill.title');
    const displayLoadingText = loadingText ?? t('deliveryAddressPill.loadingText');
    const displayEmptyText = emptyText ?? t('deliveryAddressPill.emptyText');

    const {data: addresses, isLoading} = useQuery({
      queryKey: ['addresses'], // Use shared query key for better caching
      queryFn: () => addressService.list(),
      staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh for 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes - keep in cache for 10 minutes
      refetchOnWindowFocus: false, // Don't refetch on window focus
      refetchOnMount: false, // Don't refetch on mount if data is fresh
    });

    const defaultAddress = useMemo(() => {
      if (!addresses || !addresses.length) {
        return undefined;
      }
      const explicitDefault = addresses.find(a => (a as any).default_address === 1);
      return explicitDefault ?? addresses[0];
    }, [addresses]);

    const subtitle = isLoading
      ? displayLoadingText
      : defaultAddress?.details || defaultAddress?.address || defaultAddress?.label || displayEmptyText;

    const handlePress = () => {
      if (!defaultAddress) {
        (onPressEmpty ?? onPress)?.();
        return;
      }
      (onPressFilled ?? onPress)?.();
    };

    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handlePress}
        style={[
          styles.container,
          {
            backgroundColor: `${palette.primary}12`,
            borderColor: `${palette.primary}25`,
          },
        ]}>
        {isRTL ? (
          <>
            {isLoading ? (
              <ActivityIndicator size="small" color={palette.primary} />
            ) : (
              <Icon
                name="chevron-left"
                size={20}
                color={palette.primary}
              />
            )}
            <View style={styles.textWrap}>
              <Text style={[styles.title, {color: palette.primary}]} numberOfLines={1}>
                {displayTitle}
              </Text>
              <Text style={[styles.subtitle, {color: palette.textSecondary}]} numberOfLines={1}>
                {subtitle}
              </Text>
            </View>
            <Icon name="location-on" size={18} color={palette.primary} />
          </>
        ) : (
          <>
            <Icon name="location-on" size={18} color={palette.primary} />
            <View style={styles.textWrap}>
              <Text style={[styles.title, {color: palette.primary}]} numberOfLines={1}>
                {displayTitle}
              </Text>
              <Text style={[styles.subtitle, {color: palette.textSecondary}]} numberOfLines={1}>
                {subtitle}
              </Text>
            </View>
            {isLoading ? (
              <ActivityIndicator size="small" color={palette.primary} />
            ) : (
              <Icon
                name="chevron-right"
                size={20}
                color={palette.primary}
              />
            )}
          </>
        )}
      </TouchableOpacity>
    );
  },
);

const createStyles = (isRTL: boolean) => StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 7,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    minWidth: 200,
    maxWidth: 240,
  },
  textWrap: {
    flex: 1,
    gap: 1,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: isRTL ? 'right' : 'left',
  },
  subtitle: {
    fontSize: 11,
    fontWeight: '600',
    opacity: 0.9,
    textAlign: isRTL ? 'right' : 'left',
  },
});

export default DeliveryAddressPill;


