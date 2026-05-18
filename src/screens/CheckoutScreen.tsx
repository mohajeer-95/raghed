import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {ScrollView, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NavigationProp, RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../context/ThemeContext';
import {AppTheme} from '../theme/themes';
import {useLanguage} from '../context/LanguageContext';
import {useTranslation} from 'react-i18next';
import {useQuery} from '@tanstack/react-query';
import {OrderSummary} from '../components/cart/OrderSummary';
import {Address} from '../components/cart/AddressSelector';
import {
  DeliveryTimeSlotSelector,
  DeliveryTimeSlot,
} from '../components/cart/DeliveryTimeSlotSelector';
import {MainStackParamList} from '../types';
import Toast from 'react-native-toast-message';
import {addressService} from '../services/address';
import {shippingTimeService} from '../services/shippingTimes';
import {cartService} from '../services/cart';
import DeliveryAddressPill from '../components/address/DeliveryAddressPill';
import {useNavigationGuard} from '../utils/navigationGuard';

type CheckoutRouteProp = RouteProp<MainStackParamList, 'Checkout'>;

const CheckoutScreen: React.FC = () => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<CheckoutRouteProp>();
  const {isNavigating, handleNavigation} = useNavigationGuard();

  const cartItems = route.params?.cartItems ?? [];
  const subtotal = route.params?.subtotal ?? 0;
  const deliveryFee = route.params?.deliveryFee ?? 8.99;
  const discount = route.params?.discount ?? 0;
  const baseTotals = useMemo(
    () => ({
      subtotal,
      deliveryFee,
      discount,
      total: Math.max(0, subtotal + deliveryFee - discount),
    }),
    [subtotal, deliveryFee, discount],
  );

  const {
    data: addresses = [],
    isLoading: addressesLoading,
  } = useQuery({
    queryKey: ['addresses'], // Use shared query key for better caching
    queryFn: () => addressService.list(),
    staleTime: 5 * 60 * 1000, // 5 minutes - data is fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes - keep in cache for 10 minutes
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnMount: false, // Don't refetch on mount if data is fresh
  });

  const defaultAddress = useMemo(() => {
    if (!addresses?.length) return undefined;
    const explicit = addresses.find((a: any) => a.default_address === 1);
    return explicit ?? addresses[0];
  }, [addresses]);

  const [slots, setSlots] = useState<DeliveryTimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [selectedSlotId, setSelectedSlotId] = useState('');

  const [apiTotals, setApiTotals] = useState<{
    subtotal: number;
    deliveryFee: number;
    discount: number;
    total: number;
  } | null>(null);
  const [calculatingTotals, setCalculatingTotals] = useState(false);

  const selectedSlot = slots.find(s => s.id === selectedSlotId);

  const totals = apiTotals ?? baseTotals;

  const loadSlots = useCallback(async () => {
    setLoadingSlots(true);
    try {
      const mapped = await shippingTimeService.list();
      setSlots(mapped);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('checkout.delivery.loadErrorTitle'),
        text2: error?.message || t('checkout.delivery.loadErrorMessage'),
      });
    } finally {
      setLoadingSlots(false);
    }
  }, [t]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  useEffect(() => {
    if (!cartItems.length || !selectedSlotId) {
      setApiTotals(null);
      return;
    }

    let cancelled = false;

    const run = async () => {
      try {
        setCalculatingTotals(true);

        const itemsPayload = cartItems.map((item: any) => {
          const rawItemId = item.item_id ?? item.id;
          const numericItemId = Number(rawItemId);

          const base: {item_id: number | string; quantity: number} = {
            item_id: Number.isNaN(numericItemId) ? rawItemId : numericItemId,
            quantity: item.quantity,
          };

          const unitId = item.unit_id;
          return unitId !== undefined && unitId !== null
            ? {
                ...base,
                unit_id: Number.isNaN(Number(unitId)) ? unitId : Number(unitId),
              }
            : base;
        });

        const totalsFromApi = await cartService.calculateTotals({
          items: itemsPayload,
          shipping_method_id: selectedSlotId,
        });

        if (cancelled) {
          return;
        }

        setApiTotals({
          subtotal: totalsFromApi.subtotal ?? baseTotals.subtotal,
          deliveryFee: totalsFromApi.deliveryFee ?? 0,
          discount: totalsFromApi.discount ?? 0,
          total:
            totalsFromApi.total ??
            Math.max(
              0,
              (totalsFromApi.subtotal ?? baseTotals.subtotal) +
                (totalsFromApi.deliveryFee ?? 0) -
                (totalsFromApi.discount ?? 0),
            ),
        });
      } catch (error: any) {
        if (cancelled) {
          return;
        }
        setApiTotals(null);
        Toast.show({
          type: 'error',
          text1: t('common.error'),
          text2: error?.message || t('cart.loadFailed.message'),
        });
      } finally {
        if (!cancelled) {
          setCalculatingTotals(false);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [cartItems, selectedSlotId, baseTotals, t]);

  const handleAddressPress = () => {
    navigation.navigate('MyAddress');
  };

  const handleAddAddress = () => {
    navigation.navigate('SelectLocation', {mode: 'add'});
  };

  const handleContinue = () => {
    if (!defaultAddress) {
      Toast.show({type: 'error', text1: t('cart.addressRequired')});
      return;
    }
    if (!selectedSlot) {
      Toast.show({type: 'error', text1: t('checkout.delivery.selectFirst')});
      return;
    }

    handleNavigation(() => {
      navigation.navigate('FinalReview', {
        cartItems,
        address: defaultAddress as Address,
        deliverySlot: selectedSlot,
        totals,
      });
    });
  };

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: palette.background}]} edges={['top']}>
      {/* Header (EXACT Home/Cart header style) */}
      <View style={[styles.homeHeader, {backgroundColor: palette.surface}]}>
        <View style={[styles.topRow, isRTL && styles.topRowRTL]}>
          <View style={[styles.brandRow, isRTL && styles.brandRowRTL]}>
            <MaterialIcon name="eco" size={26} color={palette.primary} />
            <Text style={[styles.brandText, {color: palette.primary}]}>Rageed</Text>
          </View>

          <DeliveryAddressPill
            loadingText={t('checkout.address.loading')}
            onPressFilled={handleAddressPress}
            onPressEmpty={handleAddAddress}
          />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.content, {backgroundColor: palette.background}]}
        showsVerticalScrollIndicator={false}>

        <View style={styles.cardContainer}>
          <DeliveryTimeSlotSelector
            slots={slots}
            selectedId={selectedSlotId}
            onSelect={setSelectedSlotId}
          />
          {loadingSlots && (
            <Text style={{color: palette.textSecondary, marginTop: 8, fontSize: 12}}>
              {t('checkout.delivery.loading')}
            </Text>
          )}
        </View>

        <OrderSummary
          totals={totals}
          address={defaultAddress as Address}
          deliverySlot={selectedSlot}
          showCard={false}
        />

        <TouchableOpacity
          onPress={handleContinue}
          disabled={isNavigating}
          style={[
            styles.continueButton,
            {backgroundColor: palette.primary, shadowColor: palette.shadow, opacity: isNavigating ? 0.6 : 1},
          ]}>
          <Text style={[styles.continueText, {color: palette.surface}]}
          >
            {t('checkout.continueToReview')}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    homeHeader: {
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
    },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  topRowRTL: {
    flexDirection: 'row-reverse',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandRowRTL: {
    flexDirection: 'row-reverse',
  },
  brandText: {
    fontSize: 24,
    fontWeight: '800',
  },
  content: {
    flexGrow: 1,
    padding: 20,
    gap: 16,
  },
  cardContainer: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    borderColor: 'transparent',
    backgroundColor: 'transparent',
  },
  continueButton: {
    marginTop: 8,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
    continueText: {
      fontSize: 16,
      fontWeight: '700',
    },
  });
};

export default CheckoutScreen;
