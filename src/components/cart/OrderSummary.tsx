import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../../context/ThemeContext';
import {Address} from './AddressSelector';
import {Card} from './CreditCardSelector';
import {DeliveryTimeSlot} from './DeliveryTimeSlotSelector';
import {useLanguage} from '../../context/LanguageContext';
import {useTranslation} from 'react-i18next';
import colors from '../../theme/colors';
import {useCurrency} from '../../hooks/useCurrency';

type Totals = {
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
};

type OrderSummaryProps = {
  totals: Totals;
  address?: Address;
  card?: Card;
  deliverySlot?: DeliveryTimeSlot;
  onCardPress?: () => void;
  onAddressPress?: () => void;
  showCard?: boolean;
};

type RowProps = {
  label: string;
  value: string;
  bold?: boolean;
  icon?: string;
  iconColor?: string;
  valueColor?: string;
  showDiscount?: boolean;
};

const Row = ({label, value, bold, icon, iconColor, valueColor, showDiscount}: RowProps) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;
  const finalIconColor = iconColor || palette.textSecondary;
  const finalValueColor = valueColor || (bold ? palette.primary : palette.text);
  
  return (
    <View style={[styles.row, {flexDirection: isRTL ? 'row-reverse' : 'row'}]}>
      <View style={[styles.rowLeft, isRTL && styles.rowLeftRTL]}>
        {icon && (
          <Icon 
            name={icon} 
            size={18} 
            color={finalIconColor} 
            style={styles.rowIcon}
          />
        )}
        <Text
          style={[
            styles.label,
            {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
          ]}>
          {label}
        </Text>
      </View>
      <Text
        style={[
          styles.value,
          {
            color: finalValueColor,
            textAlign: isRTL ? 'left' : 'right',
            fontWeight: bold ? '700' : '600',
            fontSize: bold ? 18 : 14,
          },
          showDiscount && styles.discountValue,
        ]}>
        {value}
      </Text>
    </View>
  );
};

const OrderSummaryComponent: React.FC<OrderSummaryProps> = ({
  totals,
  address,
  card,
  deliverySlot,
  onCardPress,
  onAddressPress,
  showCard = true,
}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;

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
      <View style={[styles.titleContainer, isRTL && styles.titleContainerRTL]}>
        <Icon name="receipt" size={20} color={palette.primary} />
        <Text
          style={[
            styles.title,
            {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
          ]}>
          {t('checkout.summary.title')}
        </Text>
      </View>
      
      <Row
        label={t('cart.summary.subtotal')}
        value={formatFromSar(totals.subtotal)}
        icon="shopping-cart"
        iconColor={palette.textSecondary}
      />
      
      <Row
        label={t('cart.summary.delivery')}
        value={formatFromSar(totals.deliveryFee)}
        icon="two-wheeler"
        iconColor={palette.primary}
      />
      
      {totals.discount > 0 && (
        <Row
          label={t('cart.summary.discount')}
          value={`-${formatFromSar(totals.discount)}`}
          icon="local-offer"
          iconColor={colors.success}
          valueColor={colors.success}
          showDiscount
        />
      )}
      
      <View style={[styles.divider, {backgroundColor: palette.border}]} />
      
      <Row
        label={t('cart.summary.total')}
        value={formatFromSar(totals.total)}
        bold
        icon="payments"
        iconColor={palette.primary}
        valueColor={palette.primary}
      />

      {address ? (
        <TouchableOpacity
          onPress={onAddressPress}
          disabled={!onAddressPress}
          activeOpacity={onAddressPress ? 0.7 : 1}
          style={[
            styles.addressSection,
            {
              backgroundColor: onAddressPress ? `${palette.primary}08` : 'transparent',
              borderColor: onAddressPress ? `${palette.primary}20` : 'transparent',
            },
          ]}>
          <View style={[styles.addressSectionContent, isRTL && styles.addressSectionContentRTL]}>
            <View style={styles.addressSectionInfo}>
              <View style={[styles.addressSectionHeader, isRTL && styles.addressSectionHeaderRTL]}>
                <Icon name="location-on" size={18} color={palette.primary} />
                <Text
                  style={[
                    styles.sectionTitle,
                    {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
                  ]}>
                  {t('checkout.address.titleShort')}
                </Text>
              </View>
              <Text
                style={[
                  styles.addressValue,
                  {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
                ]}>
                {address.label}
              </Text>
              <Text
                style={[
                  styles.addressDetails,
                  {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
                ]}>
                {address.details}
              </Text>
            </View>
            {onAddressPress && (
              <Icon
                name={isRTL ? 'chevron-left' : 'chevron-right'}
                size={24}
                color={palette.primary}
              />
            )}
          </View>
        </TouchableOpacity>
      ) : null}

      {showCard
        ? card
          ? (
            <TouchableOpacity
              onPress={onCardPress}
              disabled={!onCardPress}
              activeOpacity={onCardPress ? 0.7 : 1}
              style={[
                styles.cardSection,
                {
                  backgroundColor: onCardPress ? `${palette.primary}08` : 'transparent',
                  borderColor: onCardPress ? `${palette.primary}20` : 'transparent',
                },
              ]}>
              <View style={[styles.cardSectionContent, isRTL && styles.cardSectionContentRTL]}>
                <View style={styles.cardSectionInfo}>
                  <View style={[styles.cardSectionHeader, isRTL && styles.cardSectionHeaderRTL]}>
                    <Icon name="credit-card" size={18} color={palette.primary} />
                    <Text
                      style={[
                        styles.sectionTitle,
                        {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
                      ]}>
                      {t('checkout.payment.titleShort')}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.cardValue,
                      {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
                    ]}>
                    {card.brand} •••• {card.last4}
                  </Text>
                  {card.holder && (
                    <Text
                      style={[
                        styles.cardHolder,
                        {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
                      ]}>
                      {card.holder}
                    </Text>
                  )}
                </View>
                {onCardPress && (
                  <Icon
                    name={isRTL ? 'chevron-left' : 'chevron-right'}
                    size={24}
                    color={palette.primary}
                  />
                )}
              </View>
            </TouchableOpacity>
            )
          : (
            <TouchableOpacity
              onPress={onCardPress}
              activeOpacity={0.7}
              style={[
                styles.cardSection,
                styles.addCardSection,
                {
                  backgroundColor: `${palette.primary}08`,
                  borderColor: `${palette.primary}30`,
                  borderStyle: 'dashed',
                },
              ]}>
              <View style={[styles.cardSectionContent, isRTL && styles.cardSectionContentRTL]}>
                <View style={styles.cardSectionInfo}>
                  <View style={[styles.cardSectionHeader, isRTL && styles.cardSectionHeaderRTL]}>
                    <Icon name="add-circle-outline" size={18} color={palette.primary} />
                    <Text
                      style={[
                        styles.sectionTitle,
                        {color: palette.primary, textAlign: isRTL ? 'right' : 'left'},
                      ]}>
                      {t('checkout.payment.titleShort')}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.addCardText,
                      {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
                    ]}>
                    {t('checkout.payment.addNew') || 'Add Credit Card'}
                  </Text>
                </View>
                <Icon
                  name={isRTL ? 'chevron-left' : 'chevron-right'}
                  size={24}
                  color={palette.primary}
                />
              </View>
            </TouchableOpacity>
            )
        : null}

      {deliverySlot ? (
        <View
          style={[
            styles.deliverySlotSection,
            {
              backgroundColor: `${palette.primary}08`,
              borderColor: `${palette.primary}20`,
            },
          ]}>
          <View style={[styles.deliverySlotHeader, isRTL && styles.deliverySlotHeaderRTL]}>
            <View style={[styles.deliverySlotIconContainer, {backgroundColor: `${palette.primary}15`}]}>
              <Icon name="two-wheeler" size={20} color={palette.primary} />
            </View>
            <View style={styles.deliverySlotInfo}>
              <View style={[styles.deliverySlotTitleRow, isRTL && styles.deliverySlotTitleRowRTL]}>
                <Text
                  style={[
                    styles.deliverySlotTitle,
                    {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
                  ]}>
                  {t('checkout.delivery.titleShort')}
                </Text>
                {totals.deliveryFee > 0 && (
                  <Text
                    style={[
                      styles.deliverySlotCost,
                      {color: palette.primary, textAlign: isRTL ? 'left' : 'right'},
                    ]}>
                    {formatFromSar(totals.deliveryFee)}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.deliverySlotTime,
                  {color: palette.primary, textAlign: isRTL ? 'right' : 'left'},
                ]}>
                {deliverySlot.from} – {deliverySlot.to}
              </Text>
              {deliverySlot.label ? (
                <Text
                  style={[
                    styles.deliverySlotLabel,
                    {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
                  ]}>
                  {deliverySlot.label}
                </Text>
              ) : null}
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
};

export const OrderSummary = memo(OrderSummaryComponent);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
    gap: 12,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  titleContainerRTL: {
    flexDirection: 'row-reverse',
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  rowLeftRTL: {
    flexDirection: 'row-reverse',
  },
  rowIcon: {
    marginRight: 0,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
  },
  discountValue: {
    fontWeight: '700',
  },
  divider: {
    height: 1.5,
    marginVertical: 8,
    borderRadius: 1,
  },
  section: {
    marginTop: 6,
    gap: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionValue: {
    fontSize: 13,
  },
  cardSection: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  addCardSection: {
    borderWidth: 1.5,
  },
  cardSectionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardSectionContentRTL: {
    flexDirection: 'row-reverse',
  },
  cardSectionInfo: {
    flex: 1,
    gap: 6,
  },
  cardSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardSectionHeaderRTL: {
    flexDirection: 'row-reverse',
  },
  cardValue: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  cardHolder: {
    fontSize: 13,
    fontWeight: '500',
  },
  addCardText: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  addressSection: {
    marginTop: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  addressSectionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addressSectionContentRTL: {
    flexDirection: 'row-reverse',
  },
  addressSectionInfo: {
    flex: 1,
    gap: 6,
  },
  addressSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addressSectionHeaderRTL: {
    flexDirection: 'row-reverse',
  },
  addressValue: {
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  addressDetails: {
    fontSize: 13,
    fontWeight: '500',
  },
  deliverySlotSection: {
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    padding: 16,
  },
  deliverySlotHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  deliverySlotHeaderRTL: {
    flexDirection: 'row-reverse',
  },
  deliverySlotIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliverySlotInfo: {
    flex: 1,
    gap: 4,
  },
  deliverySlotTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  deliverySlotTitleRowRTL: {
    flexDirection: 'row-reverse',
  },
  deliverySlotTitle: {
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  deliverySlotCost: {
    fontSize: 16,
    fontWeight: '800',
    marginLeft: 8,
  },
  deliverySlotTime: {
    fontSize: 16,
    fontWeight: '700',
  },
  deliverySlotLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
});

