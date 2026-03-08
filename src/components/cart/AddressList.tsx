import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {useTranslation} from 'react-i18next';
import {Address} from './AddressSelector';

type AddressListProps = {
  addresses: Address[];
  selectedId: string;
  onSelect: (id: string) => void;
  onAddNew?: () => void;
};

export const AddressCard: React.FC<{
  address: Address & {name?: string; phone?: string};
  selected: boolean;
  onPress: () => void;
}> = ({address, selected, onPress}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;

  return (
    <TouchableOpacity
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
        name={selected ? 'check-circle' : 'map-pin'}
        size={18}
        color={selected ? palette.primary : palette.textSecondary}
      />
      <View
        style={[
          styles.itemInfo,
          isRTL && {alignItems: 'flex-end'},
        ]}>
        <Text style={[styles.label, {color: palette.text}]}>
          {address.label}
        </Text>
        {!!address.details && (
          <Text style={[styles.details, {color: palette.textSecondary}]}>
            {address.details}
          </Text>
        )}
        {address.phone && (
          <Text style={[styles.details, {color: palette.textSecondary}]}>
            {address.phone}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const AddressListComponent: React.FC<AddressListProps> = ({
  addresses,
  selectedId,
  onSelect,
  onAddNew,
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
        {t('checkout.address.title')}
      </Text>
      {addresses.length === 0 ? (
        <Text
          style={[
            styles.empty,
            {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
          ]}>
          {t('checkout.address.empty')}
        </Text>
      ) : (
        addresses.map(address => {
          const active = address.id === selectedId;
          return (
            <AddressCard
              key={address.id}
              address={address as any}
              selected={active}
              onPress={() => onSelect(address.id)}
            />
          );
        })
      )}

      <TouchableOpacity style={styles.addNew} onPress={onAddNew}>
        <Icon name="plus" size={16} color={palette.primary} />
        <Text style={[styles.addText, {color: palette.primary}]}>
          {t('checkout.address.addNew')}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export const AddressList = memo(AddressListComponent);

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
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  details: {
    fontSize: 13,
    marginTop: 4,
  },
  addNew: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addText: {
    fontSize: 14,
    fontWeight: '700',
  },
});

