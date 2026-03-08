import React, {memo, useMemo} from 'react';
import {ActivityIndicator, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useQuery} from '@tanstack/react-query';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {useTranslation} from 'react-i18next';
import {addressService} from '../../services/address';

type DefaultAddressCardProps = {
  onManagePress?: () => void;
};

export const DefaultAddressCard: React.FC<DefaultAddressCardProps> = memo(
  ({onManagePress}) => {
    const {theme} = useTheme();
    const {isRTL} = useLanguage();
    const {t} = useTranslation();
    const palette = theme.colors;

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

    if (isLoading && !addresses) {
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
          <View style={styles.row}>
            <View style={styles.iconBadge}>
              <Icon name="map-pin" size={18} color={palette.primary} />
            </View>
            <View style={styles.textContainer}>
              <Text
                style={[
                  styles.title,
                  {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
                ]}>
                {t('checkout.address.title')}
              </Text>
              <View style={styles.shimmerLine} />
              <View style={[styles.shimmerLine, {width: '60%', marginTop: 4}]} />
            </View>
            <ActivityIndicator size="small" color={palette.primary} />
          </View>
        </View>
      );
    }

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onManagePress}
        style={[
          styles.card,
          {
            backgroundColor: palette.surface,
            borderColor: palette.border,
            shadowColor: palette.shadow,
          },
        ]}>
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <View style={[styles.iconBadge, {backgroundColor: `${palette.primary}15`}]}>
              <Icon name="map-pin" size={18} color={palette.primary} />
            </View>
            <Text
              style={[
                styles.title,
                {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
              ]}>
              {t('checkout.address.title')}
            </Text>
             <Text
              style={[
                styles.addressLabel,
                {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
              ]}
              numberOfLines={1}>
              {(defaultAddress as any).label || (defaultAddress as any).name}
            </Text>
          </View>

          {onManagePress && (
            <Icon
              name={isRTL ? 'chevron-left' : 'chevron-right'}
              size={18}
              color={palette.textSecondary}
            />
          )}
        </View>

        {defaultAddress ? (
          <View style={styles.addressBody}>
            
          </View>
        ) : null}
      </TouchableOpacity>
    );
  },
);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    //borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 20,
    //marginHorizontal: 16,
    marginTop: 8,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    marginVertical: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 11,
    marginTop: 1,
  },
  shimmerLine: {
    height: 8,
    borderRadius: 5,
    backgroundColor: '#E0E0E0',
    width: '80%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerText: {
    flex: 1,
  },
  managePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: '#00000008',
    gap: 4,
  },
  manageText: {
    fontSize: 11,
    fontWeight: '600',
  },
  addressBody: {
    marginTop: 2,
    gap: 2,
  },
  addressLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  addressDetails: {
    fontSize: 11,
  },
});

export default DefaultAddressCard;


