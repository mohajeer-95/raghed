import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import colors from '../../theme/colors';

export interface UnitOption {
  id: number | string;
  name: string;
  value: string; // e.g., "500g", "1 kg", "2 kg"
}

interface UnitSelectorProps {
  units: UnitOption[];
  selectedUnitId: number | string;
  onUnitSelect: (unitId: number | string) => void;
  label?: string;
}

const UnitSelector: React.FC<UnitSelectorProps> = ({
  units,
  selectedUnitId,
  onUnitSelect,
  label,
}) => {
  const {t} = useTranslation();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = React.useMemo(() => createStyles(theme), [theme]);
  const displayLabel = label ?? t('product.selectUnit');

  return (
    <View style={styles.container}>
      <Text style={[styles.label, {color: palette.text}]}>{displayLabel}</Text>
      <View style={styles.unitsContainer}>
        {units.map((unit, idx) => {
          const isSelected = unit.id === selectedUnitId;
          return (
            <TouchableOpacity
              key={unit.id}
              onPress={() => onUnitSelect(unit.id)}
              style={[
                styles.unitButton,
                idx !== units.length - 1 && styles.unitButtonSpacing,
                {
                  backgroundColor: isSelected ? palette.success : palette.background,
                  borderColor: isSelected ? palette.success : palette.border,
                },
              ]}
              activeOpacity={0.7}>
              <Text
                style={[
                  styles.unitText,
                  {
                    color: isSelected ? colors.white : palette.text,
                    fontWeight: isSelected ? '600' : '400',
                  },
                ]}>
                {unit.value}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const createStyles = (theme: AppTheme) => {
  return StyleSheet.create({
    container: {
      marginBottom: 18,
    },
    label: {
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 14,
    },
    unitsContainer: {
      flexDirection: 'row',
    },
    unitButton: {
      flex: 1,
      minHeight: 48,
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: 12,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    unitButtonSpacing: {
      marginRight: 12,
    },
    unitText: {
      fontSize: 15,
    },
  });
};

export default UnitSelector;
