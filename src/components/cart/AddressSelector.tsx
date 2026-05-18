import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../../context/ThemeContext';
import PressableFeedback from '../common/PressableFeedback';

export type Address = {
  id: string;
  label: string;
  details: string;
};

type AddressSelectorProps = {
  addresses: Address[];
  selectedId: string;
  onSelect: (id: string) => void;
  onManagePress?: () => void;
};

const AddressSelectorComponent: React.FC<AddressSelectorProps> = ({
  addresses,
  selectedId,
  onSelect,
  onManagePress,
}) => {
  const {t} = useTranslation();
  const {theme} = useTheme();
  const palette = theme.colors;

  const selected = addresses.find(a => a.id === selectedId) || addresses[0];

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
      <View style={styles.header}>
        <Text style={[styles.title, {color: palette.text}]}>
          {t('checkout.address.title')}
        </Text>
        <PressableFeedback
          feedbackType="opacity"
          pressOpacity={0.7}
          onPress={onManagePress}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Text style={[styles.manage, {color: palette.primary}]}>
            {t('common.edit')}
          </Text>
        </PressableFeedback>
      </View>

      {selected ? (
        <PressableFeedback
          feedbackType="opacity"
          pressOpacity={0.85}
          onPress={() => onSelect(selected.id)}
          style={[
            styles.selected,
            {borderColor: palette.primary, backgroundColor: palette.surfaceAlt || palette.background},
          ]}>
          <View style={styles.row}>
            <Icon name="map-pin" size={16} color={palette.primary} />
            <Text style={[styles.label, {color: palette.text}]}>{selected.label}</Text>
          </View>
          <Text style={[styles.details, {color: palette.textSecondary}]}>
            {selected.details}
          </Text>
        </PressableFeedback>
      ) : (
        <Text style={[styles.empty, {color: palette.textSecondary}]}>
          {t('checkout.address.empty')}
        </Text>
      )}
    </View>
  );
};

export const AddressSelector = memo(AddressSelectorComponent);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
  },
  manage: {
    fontSize: 14,
    fontWeight: '700',
  },
  selected: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  details: {
    fontSize: 13,
  },
  empty: {
    fontSize: 14,
  },
});

