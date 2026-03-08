import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {useTranslation} from 'react-i18next';
import PressableFeedback from '../common/PressableFeedback';

export type DeliveryTimeSlot = {
  id: string;
  from: string; // e.g. "09:00"
  to: string; // e.g. "11:00"
  label?: string; // e.g. "Morning"
};

type DeliveryTimeSlotSelectorProps = {
  slots: DeliveryTimeSlot[];
  selectedId: string;
  onSelect: (id: string) => void;
};

/**
 * Single delivery time slot item
 */
export const DeliveryTimeSlotItem: React.FC<{
  slot: DeliveryTimeSlot;
  selected: boolean;
  onPress: () => void;
}> = ({slot, selected, onPress}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;

  return (
    <PressableFeedback
      feedbackType="opacity"
      pressOpacity={0.85}
      onPress={onPress}
      style={[
        styles.item,
        {
          borderColor: selected ? palette.primary : palette.border,
          backgroundColor: selected
            ? palette.surfaceAlt || palette.background
            : palette.surface,
          flexDirection: isRTL ? 'row-reverse' : 'row',
        },
      ]}>
      <Icon
        name={selected ? 'check-circle' : 'clock'}
        size={18}
        color={selected ? palette.primary : palette.textSecondary}
      />
      <View style={[styles.itemInfo, isRTL && styles.itemInfoRTL]}>
        <Text style={[styles.timeRange, {color: palette.text}]}>
          {slot.from}  {slot.to}
        </Text>
        {slot.label ? (
          <Text style={[styles.label, {color: palette.textSecondary}]}>{slot.label}</Text>
        ) : null}
      </View>
    </PressableFeedback>
  );
};

/**
 * Delivery time slot selector list
 */
const DeliveryTimeSlotSelectorComponent: React.FC<DeliveryTimeSlotSelectorProps> = ({
  slots,
  selectedId,
  onSelect,
}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const palette = theme.colors;

  return (
    <View style={styles.container}>
      <Text
        style={[
          styles.title,
          {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
        ]}>
        {t('checkout.delivery.title')}
      </Text>
      {slots.length === 0 ? (
        <Text
          style={[
            styles.empty,
            {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
          ]}>
          {t('checkout.delivery.empty')}
        </Text>
      ) : (
        slots.map(slot => (
          <DeliveryTimeSlotItem
            key={slot.id}
            slot={slot}
            selected={slot.id === selectedId}
            onPress={() => onSelect(slot.id)}
          />
        ))
      )}
    </View>
  );
};

export const DeliveryTimeSlotSelector = memo(DeliveryTimeSlotSelectorComponent);

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  empty: {
    fontSize: 14,
  },
  item: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 10,
  },
  itemInfo: {
    flex: 1,
  },
  itemInfoRTL: {
    alignItems: 'flex-end',
  },
  timeRange: {
    fontSize: 14,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    marginTop: 2,
  },
});

export default DeliveryTimeSlotSelector;



