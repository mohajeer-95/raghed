import React, {useMemo, useState, useEffect, useCallback} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Modal,
  FlatList,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NavigationProp, RouteProp, useNavigation, useRoute, useFocusEffect} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../context/ThemeContext';
import {AppTheme} from '../theme/themes';
import {useLanguage} from '../context/LanguageContext';
import {CartItemCard} from '../components/cart/CartItemCard';
import {OrderSummary} from '../components/cart/OrderSummary';
import {MainStackParamList} from '../types';
import {Address} from '../components/cart/AddressSelector';
import {Card} from '../components/cart/CreditCardSelector';
import {orderService} from '../services/orders';
import {creditCardService} from '../services/creditCards';
import {addressService} from '../services/address';
import {cartService, CartTotals} from '../services/cart';
import Toast from 'react-native-toast-message';
import colors from '../theme/colors';
import {useNavigationGuard} from '../utils/navigationGuard';

type FinalReviewRouteProp = RouteProp<MainStackParamList, 'FinalReview'>;

const FinalReviewScreen: React.FC = () => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<FinalReviewRouteProp>();
  const {isNavigating, handleNavigation} = useNavigationGuard();

  const cartItems = route.params?.cartItems ?? [];
  const address = route.params?.address as Address | undefined;
  const initialCard = route.params?.card as Card | undefined;
  const deliverySlot = route.params?.deliverySlot as {id: number | string} | undefined;
  const baseTotals = route.params?.totals ?? {
    subtotal: 0,
    deliveryFee: 0,
    discount: 0,
    total: 0,
  };

  const [placing, setPlacing] = useState(false);
  const [selectedCard, setSelectedCard] = useState<Card | undefined>(initialCard);
  const [cards, setCards] = useState<Card[]>([]);
  const [loadingCards, setLoadingCards] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState<Address | undefined>(address);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [apiTotals, setApiTotals] = useState<CartTotals | null>(null);
  const [calculatingTotals, setCalculatingTotals] = useState(false);

  const itemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + (item.quantity ?? 0), 0),
    [cartItems],
  );

  const normalizeDisplayText = (value: unknown, fallback = ''): string => {
    if (typeof value !== 'string') {
      return fallback;
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : fallback;
  };

  const loadCards = useCallback(async (isRefresh = false) => {
    if (!isRefresh) {
      setLoadingCards(true);
    }
    try {
      const list = await creditCardService.list();
      const normalizedCards: Card[] = list.map((card, index) => ({
        ...card,
        brand: normalizeDisplayText(card.brand, 'Card'),
        last4: normalizeDisplayText(card.last4, String(index + 1).padStart(4, '0')),
        holder: normalizeDisplayText(card.holder, undefined as unknown as string),
      }));
      setCards(normalizedCards);
      // If no card selected and we have cards, select the first/default one
      if (!selectedCard && normalizedCards.length > 0) {
        const defaultCard =
          normalizedCards.find(c => (c as any).is_default === 1) || normalizedCards[0];
        setSelectedCard(defaultCard);
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to load cards',
        text2: error?.message || 'Please try again',
      });
    } finally {
      setLoadingCards(false);
    }
  }, [selectedCard]);

  const loadAddresses = useCallback(async (isRefresh = false) => {
    if (!isRefresh) {
      setLoadingAddresses(true);
    }
    try {
      const list = await addressService.list();
      const normalizedAddresses: Address[] = list.map(addr => ({
        id: String(addr.id),
        label: normalizeDisplayText(addr.label, normalizeDisplayText(addr.name, 'Address')),
        details: normalizeDisplayText(addr.details, normalizeDisplayText(addr.address, 'No details')),
      }));
      setAddresses(normalizedAddresses);
      // If no address selected and we have addresses, select the first/default one
      if (!selectedAddress && normalizedAddresses.length > 0) {
        const defaultAddr = normalizedAddresses.find(a => {
          const original = list.find(l => String(l.id) === a.id);
          return (original as any)?.default_address === 1;
        }) || normalizedAddresses[0];
        setSelectedAddress(defaultAddr);
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to load addresses',
        text2: error?.message || 'Please try again',
      });
    } finally {
      setLoadingAddresses(false);
    }
  }, [selectedAddress]);

  // Calculate totals from API
  const calculateCartTotals = useCallback(async () => {
    if (!cartItems.length || !deliverySlot?.id) {
      setApiTotals(null);
      return;
    }

    try {
      setCalculatingTotals(true);

      const itemsPayload = cartItems.map((item: any) => {
        const rawItemId = item.item_id ?? item.id;
        const numericItemId = Number(rawItemId);

        const base: {item_id: number | string; quantity: number} = {
          item_id: Number.isNaN(numericItemId) ? rawItemId : numericItemId,
          quantity: item.quantity,
        };

        const unitId = item.unit_id ?? item.unitId;
        return unitId !== undefined && unitId !== null
          ? {
              ...base,
              unit_id: Number.isNaN(Number(unitId)) ? unitId : Number(unitId),
            }
          : base;
      });

      const totalsFromApi = await cartService.calculateTotals({
        items: itemsPayload,
        shipping_method_id: deliverySlot.id,
      });

      // Use API values directly from the response
      // API response structure:
      // {
      //   "subtotal": 5,
      //   "shipping": { "id": 3, "name": "10:00 12:30", "cost": 0 },
      //   "total": 5
      // }
      setApiTotals({
        subtotal: totalsFromApi.subtotal,
        deliveryFee: totalsFromApi.deliveryFee,
        discount: totalsFromApi.discount,
        total: totalsFromApi.total,
      });
    } catch (error: any) {
      setApiTotals(null);
      Toast.show({
        type: 'error',
        text1: 'Failed to calculate totals',
        text2: error?.message || 'Please try again',
      });
    } finally {
      setCalculatingTotals(false);
    }
  }, [cartItems, deliverySlot, baseTotals]);

  // Use API totals if available, otherwise use base totals
  const totals = apiTotals ?? baseTotals;

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([loadCards(true), loadAddresses(true), calculateCartTotals()]);
    } finally {
      setRefreshing(false);
    }
  }, [loadCards, loadAddresses, calculateCartTotals]);

  useEffect(() => {
    loadCards();
    loadAddresses();
    calculateCartTotals();
  }, [loadCards, loadAddresses, calculateCartTotals]);

  // Reload cards when screen comes into focus (e.g., after adding a new card)
  useFocusEffect(
    useCallback(() => {
      loadCards();
    }, [loadCards]),
  );

  const handleCardPress = () => {
    // If no cards available, navigate directly to add card screen
    if (cards.length === 0 && !loadingCards) {
      navigation.navigate('AddEditCreditCard', {mode: 'add', returnTo: 'FinalReview'});
      return;
    }
    setShowCardModal(true);
  };

  const handleSelectCard = (card: Card) => {
    setSelectedCard(card);
    setShowCardModal(false);
  };

  const handleAddNewCard = () => {
    setShowCardModal(false);
    navigation.navigate('AddEditCreditCard', {mode: 'add', returnTo: 'FinalReview'});
  };

  const handleAddressPress = () => {
    setShowAddressModal(true);
  };

  const handleSelectAddress = (addr: Address) => {
    setSelectedAddress(addr);
    setShowAddressModal(false);
  };

  const handleAddNewAddress = () => {
    setShowAddressModal(false);
    navigation.navigate('SelectLocation', {mode: 'add'});
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress?.id) {
      Toast.show({type: 'error', text1: 'Select an address'});
      return;
    }
    if (!selectedCard?.id) {
      Toast.show({type: 'error', text1: 'Select a payment method'});
      return;
    }

    // Prevent double taps
    if (placing || isNavigating) {
      return;
    }

    handleNavigation(() => {
      // Navigation guard will prevent double taps
      // The actual async work happens below
    });

    setPlacing(true);
    try {
      // Convert IDs to numbers so backend receives numeric values
      const numericAddressId = Number(selectedAddress.id);
      const numericPaymentMethodId = Number(selectedCard.id ?? 1);
      const rawShippingMethodId = route.params?.deliverySlot?.id;
      const numericShippingMethodId =
        rawShippingMethodId !== undefined ? Number(rawShippingMethodId) : NaN;

      const payload = {
        address_id: Number.isNaN(numericAddressId) ? selectedAddress.id : numericAddressId,
        // Always send a number for shipping_method_id when possible
        shipping_method_id: Number.isNaN(numericShippingMethodId)
          ? rawShippingMethodId
          : numericShippingMethodId,
        payment_method_id: 2,
        // Only include unit_id when it exists to avoid sending `undefined`
        // TODO: include selected delivery slot id when backend contract is confirmed
        items: cartItems.map(item => {
          // Prefer the underlying product id (item.item_id); fall back to item.id if needed
          const rawItemId = (item as any).item_id ?? item.id;
          const numericItemId = Number(rawItemId);

          const base: {item_id: number | string; quantity: number} = {
            item_id: Number.isNaN(numericItemId) ? rawItemId : numericItemId,
          quantity: item.quantity,
          };

          const unitId = (item as any).unit_id ?? (item as any).unitId ?? item.unit_id;
          return unitId !== undefined && unitId !== null
            ? {...base, unit_id: Number.isNaN(Number(unitId)) ? unitId : Number(unitId)}
            : base;
        }),
      };
      const res = await orderService.create(payload);
      const orderId = res?.order_id || res?.id || 'ORDER';
      navigation.navigate('TrackOrder', {
        orderId: String(orderId),
        status: res?.status || 'preparing',
        cartItems,
        totals,
        address: selectedAddress,
        card: selectedCard,
      });
      Toast.show({type: 'success', text1: 'Order placed'});
    } catch (error: any) {
      const serverErrors =
        error?.response?.data?.errors &&
        Object.values(error.response.data.errors)?.flat?.();
      const message =
        (serverErrors && Array.isArray(serverErrors) && serverErrors[0]) ||
        error?.response?.data?.message ||
        error?.message ||
        'Please try again';
      Toast.show({type: 'error', text1: 'Order failed', text2: String(message)});
    } finally {
      setPlacing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, {backgroundColor: palette.background}]}>
      <ScrollView
        contentContainerStyle={[styles.content, {backgroundColor: palette.background}]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[palette.primary]}
            tintColor={palette.primary}
          />
        }>
        <View style={[styles.headerContainer, isRTL && styles.headerContainerRTL]}>
          <View style={[styles.titleIconContainer, {backgroundColor: `${palette.primary}15`}]}>
            <Icon name="check-circle" size={24} color={palette.primary} />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={[styles.title, {color: palette.text}]}>Final Review</Text>
            <Text style={[styles.subtitle, {color: palette.textSecondary}]}>
              Confirm your order before placing
            </Text>
          </View>
        </View>

        <View style={[styles.section, {backgroundColor: palette.surface, borderRadius: 16, padding: 16}]}>
          <View style={[styles.sectionHeader, isRTL && styles.sectionHeaderRTL]}>
            <Icon name="shopping-bag" size={20} color={palette.primary} />
            <Text style={[styles.sectionTitle, {color: palette.text}]}>
              Items ({itemCount})
            </Text>
          </View>
          {cartItems.map(item => (
            <CartItemCard
              key={item.id}
              itemName={item.name}
              itemPrice={item.price}
              quantity={item.quantity}
              itemImage={item.image}
              readOnly
            />
          ))}
        </View>

        <OrderSummary
          totals={totals}
          address={selectedAddress}
          card={selectedCard}
          showCard={true}
          deliverySlot={deliverySlot}
          onCardPress={handleCardPress}
          onAddressPress={handleAddressPress}
        />

        <TouchableOpacity
          onPress={handlePlaceOrder}
          disabled={placing || isNavigating}
          style={[
            styles.placeButton,
            {
              backgroundColor: placing ? palette.border : palette.primary,
              shadowColor: palette.shadow,
            },
          ]}>
          {placing ? (
            <View style={styles.buttonContent}>
              <ActivityIndicator color={palette.surface} />
              <Text style={[styles.placeText, {color: palette.surface}]}>Placing...</Text>
            </View>
          ) : (
            <View style={styles.buttonContent}>
              <Icon name="check-circle" size={20} color={palette.surface} />
              <Text style={[styles.placeText, {color: palette.surface}]}>Place Order</Text>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Card Selection Modal */}
      <Modal
        visible={showCardModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCardModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: palette.surface}]}>
            <View style={[styles.modalHeader, isRTL && styles.modalHeaderRTL]}>
              <Text style={[styles.modalTitle, {color: palette.text}]}>
                Select Payment Method
              </Text>
              <TouchableOpacity
                onPress={() => setShowCardModal(false)}
                style={styles.modalCloseButton}>
                <Icon name="close" size={24} color={palette.text} />
              </TouchableOpacity>
            </View>

            {loadingCards ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color={palette.primary} />
              </View>
            ) : (
              <FlatList
                data={cards}
                keyExtractor={item => item.id}
                renderItem={({item}) => (
                  <TouchableOpacity
                    onPress={() => handleSelectCard(item)}
                    style={[
                      styles.cardOption,
                      {
                        backgroundColor:
                          selectedCard?.id === item.id ? palette.primary : palette.background,
                        borderColor:
                          selectedCard?.id === item.id ? palette.primary : palette.border,
                      },
                      isRTL && styles.cardOptionRTL,
                    ]}>
                    <View style={[styles.cardOptionContent, isRTL && styles.cardOptionContentRTL]}>
                      <View style={styles.cardOptionInfo}>
                        <View style={[styles.cardOptionHeader, isRTL && styles.cardOptionHeaderRTL]}>
                          <Icon
                            name="credit-card"
                            size={20}
                            color={selectedCard?.id === item.id ? palette.surface : palette.textSecondary}
                          />
                          {(() => {
                            const cardTitle = normalizeDisplayText(
                              item.brand,
                              normalizeDisplayText(item.holder, 'Card'),
                            );
                            const cardLast4 = normalizeDisplayText(item.last4, '----');
                            return (
                              <Text
                                style={[
                                  styles.cardOptionBrand,
                                  {
                                    color:
                                      selectedCard?.id === item.id ? palette.surface : palette.text,
                                  },
                                ]}>
                                {cardTitle} •••• {cardLast4}
                              </Text>
                            );
                          })()}
                        </View>
                        {item.holder && (
                          <Text
                            style={[
                              styles.cardOptionHolder,
                              {
                                color:
                                  selectedCard?.id === item.id
                                    ? `${palette.surface}D9`
                                    : palette.textSecondary,
                              },
                            ]}>
                            {item.holder}
                          </Text>
                        )}
                      </View>
                      {selectedCard?.id === item.id && (
                        <Icon name="check-circle" size={24} color={palette.surface} />
                      )}
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={styles.modalEmpty}>
                    <Icon name="credit-card-off" size={48} color={palette.textSecondary} />
                    <Text style={[styles.modalEmptyText, {color: palette.textSecondary}]}>
                      No cards available
                    </Text>
                  </View>
                }
                contentContainerStyle={styles.modalListContent}
              />
            )}

            <TouchableOpacity
              onPress={handleAddNewCard}
              style={[
                styles.modalAddButton,
                {
                  backgroundColor: `${palette.primary}12`,
                  borderColor: `${palette.primary}30`,
                },
                isRTL && styles.modalAddButtonRTL,
              ]}>
              <Icon name="add" size={20} color={palette.primary} />
              <Text style={[styles.modalAddText, {color: palette.primary}]}>
                Add New Card
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Address Selection Modal */}
      <Modal
        visible={showAddressModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddressModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: palette.surface}]}>
            <View style={[styles.modalHeader, isRTL && styles.modalHeaderRTL]}>
              <Text style={[styles.modalTitle, {color: palette.text}]}>
                Select Delivery Address
              </Text>
              <TouchableOpacity
                onPress={() => setShowAddressModal(false)}
                style={styles.modalCloseButton}>
                <Icon name="close" size={24} color={palette.text} />
              </TouchableOpacity>
            </View>

            {loadingAddresses ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color={palette.primary} />
              </View>
            ) : (
              <FlatList
                data={addresses}
                keyExtractor={item => item.id}
                renderItem={({item}) => (
                  <TouchableOpacity
                    onPress={() => handleSelectAddress(item)}
                    style={[
                      styles.addressOption,
                      {
                        backgroundColor:
                          selectedAddress?.id === item.id
                            ? palette.primary
                            : palette.background,
                        borderColor:
                          selectedAddress?.id === item.id ? palette.primary : palette.border,
                      },
                      isRTL && styles.addressOptionRTL,
                    ]}>
                    <View
                      style={[styles.addressOptionContent, isRTL && styles.addressOptionContentRTL]}>
                      <View style={styles.addressOptionInfo}>
                        <View
                          style={[
                            styles.addressOptionHeader,
                            isRTL && styles.addressOptionHeaderRTL,
                          ]}>
                          <Icon
                            name="location-on"
                            size={20}
                            color={
                              selectedAddress?.id === item.id
                                ? palette.surface
                                : palette.textSecondary
                            }
                          />
                          <Text
                            style={[
                              styles.addressOptionLabel,
                              {
                                color:
                                  selectedAddress?.id === item.id ? palette.surface : palette.text,
                              },
                            ]}>
                            {normalizeDisplayText(item.label, 'Address')}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.addressOptionDetails,
                            {
                              color:
                                selectedAddress?.id === item.id
                                  ? `${palette.surface}D9`
                                  : palette.textSecondary,
                              marginLeft: isRTL ? 0 : 30,
                              marginRight: isRTL ? 30 : 0,
                            },
                          ]}>
                          {normalizeDisplayText(item.details, 'No details')}
                        </Text>
                      </View>
                      {selectedAddress?.id === item.id && (
                        <Icon name="check-circle" size={24} color={palette.surface} />
                      )}
                    </View>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={styles.modalEmpty}>
                    <Icon name="location-off" size={48} color={palette.textSecondary} />
                    <Text style={[styles.modalEmptyText, {color: palette.textSecondary}]}>
                      No addresses available
                    </Text>
                  </View>
                }
                contentContainerStyle={styles.modalListContent}
              />
            )}

            <TouchableOpacity
              onPress={handleAddNewAddress}
              style={[
                styles.modalAddButton,
                {
                  backgroundColor: `${palette.primary}12`,
                  borderColor: `${palette.primary}30`,
                },
                isRTL && styles.modalAddButtonRTL,
              ]}>
              <Icon name="add" size={20} color={palette.primary} />
              <Text style={[styles.modalAddText, {color: palette.primary}]}>
                Add New Address
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    safeArea: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      padding: 20,
      gap: 20,
    },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 8,
  },
  headerContainerRTL: {
    flexDirection: 'row-reverse',
  },
  titleIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    gap: 12,
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  sectionHeaderRTL: {
    flexDirection: 'row-reverse',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  placeButton: {
    marginTop: 12,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  placeText: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 20,
  },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
    },
  modalHeaderRTL: {
    flexDirection: 'row-reverse',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  modalCloseButton: {
    padding: 4,
  },
  modalLoading: {
    padding: 40,
    alignItems: 'center',
  },
  modalListContent: {
    padding: 20,
    gap: 12,
  },
  cardOption: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 16,
  },
  cardOptionRTL: {
    flexDirection: 'row-reverse',
  },
  cardOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardOptionContentRTL: {
    flexDirection: 'row-reverse',
  },
  cardOptionInfo: {
    flex: 1,
    gap: 6,
  },
  cardOptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardOptionHeaderRTL: {
    flexDirection: 'row-reverse',
  },
  cardOptionBrand: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardOptionHolder: {
    fontSize: 13,
    fontWeight: '500',
    marginLeft: 30,
  },
  modalEmpty: {
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  modalEmptyText: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 12,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    gap: 8,
  },
  modalAddButtonRTL: {
    flexDirection: 'row-reverse',
  },
  modalAddText: {
    fontSize: 16,
    fontWeight: '700',
  },
  addressOption: {
    borderWidth: 1.5,
    borderRadius: 14,
    padding: 16,
  },
  addressOptionRTL: {
    flexDirection: 'row-reverse',
  },
  addressOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addressOptionContentRTL: {
    flexDirection: 'row-reverse',
  },
  addressOptionInfo: {
    flex: 1,
    gap: 6,
  },
  addressOptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addressOptionHeaderRTL: {
    flexDirection: 'row-reverse',
  },
  addressOptionLabel: {
    fontSize: 16,
    fontWeight: '700',
  },
    addressOptionDetails: {
      fontSize: 13,
      fontWeight: '500',
    },
  });
};

export default FinalReviewScreen;
