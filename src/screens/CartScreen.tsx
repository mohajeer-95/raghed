import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NavigationProp, useNavigation, useFocusEffect} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useQuery} from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {AppTheme} from '../theme/themes';
import {CartOverviewItemRow} from '../components/cart/CartOverviewItemRow';
import {CartOverviewSummary} from '../components/cart/CartOverviewSummary';
import {MainStackParamList} from '../types';
import {useCart, CartItem} from '../context/CartContext';
import {useCartActions} from '../hooks/useCartActions';
import {addressService} from '../services/address';
import LoadingComponent from '../components/LoadingComponent';
import colors from '../theme/colors';
import DeliveryAddressPill from '../components/address/DeliveryAddressPill';
import {useNavigationGuard} from '../utils/navigationGuard';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withRepeat,
  withSpring,
  interpolate,
  Easing,
} from 'react-native-reanimated';
import {Dimensions} from 'react-native';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

const CartScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const palette = theme.colors;
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const {isNavigating, handleNavigation} = useNavigationGuard();
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  // Use cart context for items (shared query with CartContext)
  const {cartItems: items, isLoading: loading, refreshCart} = useCart();
  const {updateQuantity, removeItem} = useCartActions();
  const [updating, setUpdating] = useState(false);

  // Animation shared values
  const addressHighlight = useSharedValue(0);
  const addressNudge = useSharedValue(0);
  const checkoutScale = useSharedValue(1);
  const overlayOpacity = useSharedValue(0);
  const arrowPulse = useSharedValue(0);
  const contentOpacity = useSharedValue(1);

  // Enable LayoutAnimation for Android (smooth qty changes)
  useEffect(() => {
    if (Platform.OS === 'android') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const uiManagerAny: any = UIManager;
      if (uiManagerAny?.setLayoutAnimationEnabledExperimental) {
        uiManagerAny.setLayoutAnimationEnabledExperimental(true);
      }
    }
  }, []);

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

  // Refetch cart when screen is focused (addresses will be invalidated when needed)
  useFocusEffect(
    useCallback(() => {
      refreshCart();
      // Addresses will be automatically refetched when invalidated after add/edit/delete
    }, [refreshCart]),
  );

  const defaultAddress = useMemo(() => {
    if (!addresses?.length) return undefined;
    const explicit = addresses.find((a: any) => a.default_address === 1);
    return explicit ?? addresses[0];
  }, [addresses]);

  const isEmpty = items.length === 0;
  const hasAddress = !!defaultAddress;
  const canCheckout = !isEmpty && hasAddress;
  const showAddressGuidance = !isEmpty && !hasAddress;

  // Gentle pulsing highlight when address is missing
  useEffect(() => {
    if (showAddressGuidance) {
      // Start all animations smoothly
      overlayOpacity.value = withTiming(1, {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      });
      contentOpacity.value = withTiming(0.65, {
        duration: 400,
        easing: Easing.out(Easing.cubic),
      });
      addressHighlight.value = withRepeat(
        withSequence(
          withTiming(1, {duration: 1200, easing: Easing.inOut(Easing.ease)}),
          withTiming(0.5, {duration: 1200, easing: Easing.inOut(Easing.ease)}),
        ),
        -1,
        true,
      );
      arrowPulse.value = withRepeat(
        withSequence(
          withTiming(1, {duration: 1000, easing: Easing.inOut(Easing.ease)}),
          withTiming(0.3, {duration: 1000, easing: Easing.inOut(Easing.ease)}),
        ),
        -1,
        true,
      );
    } else {
      // Smoothly remove animations
      overlayOpacity.value = withTiming(0, {
        duration: 300,
        easing: Easing.in(Easing.cubic),
      });
      contentOpacity.value = withTiming(1, {
        duration: 300,
        easing: Easing.in(Easing.cubic),
      });
      addressHighlight.value = withTiming(0, {duration: 300});
      arrowPulse.value = withTiming(0, {duration: 300});
    }
  }, [showAddressGuidance, addressHighlight, overlayOpacity, contentOpacity, arrowPulse]);

  // Address highlight animated style - more elegant
  const addressHighlightStyle = useAnimatedStyle(() => {
    const pulse = addressHighlight.value;
    const nudge = addressNudge.value;
    const scale = 1 + 0.015 * pulse + 0.02 * nudge;
    const borderOpacity = 0.4 + 0.5 * pulse + 0.4 * nudge;
    const glowIntensity = 0.2 + 0.3 * pulse + 0.2 * nudge;
    return {
      transform: [{scale}],
      borderRadius: 12,
      padding: 2,
      backgroundColor: showAddressGuidance
        ? `rgba(27, 94, 32, ${0.08 * pulse})`
        : 'transparent',
      borderWidth: showAddressGuidance ? 2 : 0,
      borderColor: showAddressGuidance
        ? `rgba(27, 94, 32, ${borderOpacity})`
        : 'transparent',
      shadowColor: palette.primary,
      shadowOpacity: glowIntensity,
      shadowOffset: {width: 0, height: 6},
      shadowRadius: 16,
      elevation: showAddressGuidance ? 8 : 0,
    };
  });

  // Arrow indicator pointing upward to address button
  const arrowStyle = useAnimatedStyle(() => {
    const pulse = arrowPulse.value;
    const translateY = interpolate(pulse, [0, 1], [0, 6]); // Move up toward button
    const opacity = interpolate(pulse, [0, 0.5, 1], [0.5, 1, 0.5]);
    return {
      opacity,
      transform: [{translateY}],
    };
  });

  // Content dimming animation
  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  // Overlay animation
  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  // Brand logo dimming animation when address is missing
  const brandDimStyle = useAnimatedStyle(() => {
    const opacity = showAddressGuidance ? 0.4 : 1;
    return {
      opacity: withTiming(opacity, {duration: 300}),
    };
  });

  // Checkout button activation animation - smoother
  useEffect(() => {
    if (canCheckout) {
      checkoutScale.value = withSpring(1.02, {
        damping: 12,
        stiffness: 200,
      });
      // Then settle back
      setTimeout(() => {
        checkoutScale.value = withSpring(1, {
          damping: 15,
          stiffness: 150,
        });
      }, 200);
    } else {
      checkoutScale.value = withTiming(1, {duration: 200});
    }
  }, [canCheckout, checkoutScale]);

  const checkoutAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: checkoutScale.value}],
  }));

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );
  const deliveryFee = 0; // matches screenshot (Shipping $0). Replace with backend later if needed.
  const discount = 0; // Can be updated from API or cart calculation later
  const total = useMemo(
    () => Math.max(0, subtotal + deliveryFee - discount),
    [subtotal, discount],
  );

  // Refresh handler
  const handleRefresh = useCallback(() => {
    refreshCart();
  }, [refreshCart]);

  const handleQuantityChange = async (id: string, qty: number, prevQty?: number) => {
    const item = items.find(i => i.id === id);
    if (!item?.item_id) return;
    
    try {
      setUpdating(true);
      await updateQuantity({
        item_id: item.item_id,
        quantity: qty,
      });
      // Query invalidation happens automatically in useCartActions
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('cart.updateFailed.title'),
        text2: error?.message || t('cart.updateFailed.message'),
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleRemove = async (id: string) => {
    const item = items.find(i => i.id === id);
    if (!item?.item_id) return;
    
    try {
      setUpdating(true);
      await removeItem({item_id: item.item_id});
      // Query invalidation happens automatically in useCartActions
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('cart.removeFailed.title'),
        text2: error?.message || t('cart.removeFailed.message'),
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleCheckout = () => {
    if (!defaultAddress) {
      Toast.show({type: 'info', text1: t('cart.addressRequired')});
      return;
    }
    handleNavigation(() => {
      navigation.navigate('Checkout', {
        cartItems: items,
        subtotal,
        deliveryFee,
      });
    });
  };

  const handleBrowseProducts = () => {
    try {
      navigation.navigate('Home' as never);
    } catch (error) {
      // Fallback navigation
    }
  };

  const handleAddressPress = () => {
    navigation.navigate('MyAddress');
  };

  const handleAddAddress = () => {
    navigation.navigate('SelectLocation', {mode: 'add'});
  };

  const handleOverlayPress = () => {
    // Soft nudge animation on header address when tapping dimmed area
    addressNudge.value = withSequence(
      withSpring(1, {damping: 8, stiffness: 200}),
      withSpring(0, {damping: 10, stiffness: 150}),
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Feather name="shopping-cart" size={80} color={palette.textSecondary} />
      </View>
      <Text style={styles.emptyTitle}>{t('cart.empty.title')}</Text>
      <Text style={styles.emptySubtitle}>{t('cart.empty.subtitle')}</Text>
      <TouchableOpacity
        style={[styles.emptyCtaButton, isRTL && styles.emptyCtaButtonRTL]}
        onPress={handleBrowseProducts}
        activeOpacity={0.8}>
        <Text style={styles.emptyCtaText}>{t('cart.empty.cta')}</Text>
        <Feather
          name={isRTL ? 'arrow-left' : 'arrow-right'}
          size={18}
          color={colors.white}
          style={styles.emptyCtaIcon}
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: palette.surface}]} edges={['top']}>
      {/* Header (EXACT Home header style) */}
      <View style={[styles.homeHeader, {backgroundColor: palette.surface}]}>
        <View style={[styles.topRow, isRTL && styles.topRowRTL]}>
          <Animated.View style={[styles.brandRow, isRTL && styles.brandRowRTL, brandDimStyle]}>
            <MaterialIcon name="eco" size={26} color={palette.primary} />
            <Text style={[styles.brandText, {color: palette.primary}]}>Rageed</Text>
          </Animated.View>

          <View style={styles.addressContainer}>
            <Animated.View style={[styles.addressHighlightWrapper, addressHighlightStyle]}>
              <DeliveryAddressPill
                loadingText={t('checkout.address.loading')}
                onPressFilled={handleAddressPress}
                onPressEmpty={handleAddAddress}
              />
            </Animated.View>
            {/* Animated arrow indicator - below button pointing up */}
            {showAddressGuidance && (
              <Animated.View style={[styles.arrowIndicator, arrowStyle]}>
                <Feather name="arrow-up" size={24} color="#FF9500" />
              </Animated.View>
            )}
          </View>
        </View>
      </View>

      <View style={styles.contentContainer}>
        {/* Dimmed content overlay when address is missing */}
        {showAddressGuidance && (
          <TouchableOpacity
            activeOpacity={1}
            onPress={handleOverlayPress}
            style={styles.overlayTouchable}>
            <Animated.View style={[styles.overlayDim, overlayAnimatedStyle]} />
          </TouchableOpacity>
        )}

        <Animated.View style={[styles.listWrapper, contentAnimatedStyle]}>
          <FlatList
          data={items}
          keyExtractor={item => item.id}
          contentContainerStyle={[
            styles.listContent,
            !isEmpty && styles.listContentWithBottom,
            isEmpty && styles.listContentEmpty,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={async () => {
                await Promise.all([handleRefresh(), refetchAddresses()]);
              }}
              tintColor={palette.primary}
              colors={[palette.primary]}
            />
          }
          showsVerticalScrollIndicator={false}
          renderItem={({item}) => (
            <CartOverviewItemRow
              name={item.name}
              unitText={item.unitText}
              price={item.price}
              quantity={item.quantity}
              imageUrl={item.image}
              onIncrease={() => handleQuantityChange(item.id, item.quantity + 1, item.quantity)}
              onDecrease={() => {
                if (item.quantity <= 1) {
                  handleRemove(item.id);
                } else {
                  handleQuantityChange(item.id, item.quantity - 1, item.quantity);
                }
              }}
            />
          )}
          ListEmptyComponent={renderEmptyState}
          />
        </Animated.View>

        {/* Bottom summary + CTA (fixed) */}
        {!isEmpty && (
          <SafeAreaView
            edges={[]}
            style={[styles.bottomWrap, {backgroundColor: palette.surface}]}>
            <View
              style={[
                styles.bottomCard,
                {
                  backgroundColor: palette.surface,
                  borderTopColor: palette.border,
                  shadowColor: palette.shadow,
                },
              ]}>
              <CartOverviewSummary
                subtotal={subtotal}
                deliveryFee={deliveryFee}
                discount={discount}
                total={total}
              />
              {/* Helper text when address is missing */}
              {showAddressGuidance && (
                <Animated.View
                  style={[
                    styles.helperTextContainer,
                    {opacity: overlayOpacity},
                  ]}>
                  <Feather
                    name="info"
                    size={16}
                    color={palette.textSecondary}
                    style={styles.helperIcon}
                  />
                  <Text style={styles.helperText}>
                    {t('cart.addressRequired') ||
                      'Please add a delivery address to continue'}
                  </Text>
                </Animated.View>
              )}
              <View style={styles.ctaWrap}>
                <Animated.View style={checkoutAnimatedStyle}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityState={{disabled: !canCheckout || isNavigating}}
                    disabled={!canCheckout || isNavigating}
                    onPress={handleCheckout}
                    activeOpacity={0.85}
                    style={[
                      styles.checkoutCta,
                      {
                        backgroundColor: canCheckout ? palette.primary : palette.border,
                        shadowColor: canCheckout ? colors.shadowDark : 'transparent',
                      },
                    ]}>
                    <Text
                      style={[
                        styles.checkoutCtaText,
                        {color: canCheckout ? palette.surface : palette.textSecondary},
                      ]}>
                      {t('cart.checkoutCta')}
                    </Text>
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </View>
          </SafeAreaView>
        )}
      </View>

      <LoadingComponent visible={loading || updating} overlay showIcon={false} />
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    homeHeader: {
      paddingHorizontal: 16,
      paddingTop: 10,
      paddingBottom: 6,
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
    addressContainer: {
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
    },
    addressHighlightWrapper: {
      borderRadius: 12,
    },
    arrowIndicator: {
      position: 'absolute',
      top: '100%',
      marginTop: 10,
      alignSelf: 'center',
      backgroundColor: '#FFFFFF',
      borderRadius: 20,
      padding: 10,
      borderWidth: 2,
      borderColor: '#FF9500',
      shadowColor: '#FF9500',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.4,
      shadowRadius: 10,
      elevation: 8,
      zIndex: 100,
    },
    contentContainer: {
      flex: 1,
      position: 'relative',
      // Keep the main content background consistent across the screen.
      backgroundColor: palette.background,
    },
    listWrapper: {
      flex: 1,
    },
    overlayTouchable: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 10,
    },
    overlayDim: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.15)',
    },
    helperTextContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 4,
      gap: 8,
    },
    helperIcon: {
      marginRight: isRTL ? 0 : 4,
      marginLeft: isRTL ? 4 : 0,
    },
    helperText: {
      fontSize: 13,
      color: palette.textSecondary,
      textAlign: 'center',
      fontWeight: '500',
      lineHeight: 18,
    },
    listContent: {
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 10,
    },
    listContentWithBottom: {
      paddingBottom: 240,
    },
    listContentEmpty: {
      flexGrow: 1,
      paddingBottom: 0,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 32,
      minHeight: 400,
    },
    emptyIconContainer: {
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: `${palette.primary}10`,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 28,
    },
    emptyTitle: {
      fontSize: 24,
      fontWeight: '700',
      color: palette.text,
      marginBottom: 12,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontSize: 16,
      color: palette.textSecondary,
      textAlign: 'center',
      paddingHorizontal: 40,
      lineHeight: 24,
      marginBottom: 32,
    },
    emptyCtaButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.primary,
      paddingHorizontal: 28,
      paddingVertical: 16,
      borderRadius: 12,
      shadowColor: colors.shadowDark,
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    emptyCtaButtonRTL: {
      flexDirection: 'row-reverse',
    },
    emptyCtaText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.white,
    },
    emptyCtaIcon: {
      marginLeft: isRTL ? 0 : 8,
      marginRight: isRTL ? 8 : 0,
    },
    bottomWrap: {
      // shadow like old design (raised from top)
      shadowOffset: {width: 0, height: -11},
      shadowOpacity: 0.1,
      shadowRadius: 1.22,
      elevation: 12,
    },
    bottomCard: {
      borderTopWidth: 1,
      paddingTop: 0,
    },
    ctaWrap: {
      paddingHorizontal: 20,
      paddingBottom: 14,
    },
    checkoutCta: {
      height: 54,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      shadowOffset: {width: 0, height: 10},
      shadowOpacity: 0.22,
      shadowRadius: 14,
      elevation: 10,
    },
    checkoutCtaText: {
      fontSize: 18,
      fontWeight: '800',
      letterSpacing: 0.2,
    },
  });
};

export default CartScreen;
