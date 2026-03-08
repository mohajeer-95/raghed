import React, {memo, useCallback, useMemo} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, TextInput} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';

interface QuantitySelectorProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  min?: number;
  max?: number;
  label?: string;
}

const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onQuantityChange,
  min = 1,
  max = 99,
  label = 'QUANTITY',
}) => {
  const {theme} = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  const handleDecrease = useCallback(() => {
    console.log('[QuantitySelector] Decrease pressed, current quantity:', quantity, 'min:', min);
    if (quantity > min) {
      const newQuantity = quantity - 1;
      console.log('[QuantitySelector] Calling onQuantityChange with:', newQuantity);
      onQuantityChange(newQuantity);
    } else {
      console.log('[QuantitySelector] Cannot decrease, already at minimum');
    }
  }, [quantity, min, onQuantityChange]);

  const handleIncrease = useCallback(() => {
    console.log('[QuantitySelector] Increase pressed, current quantity:', quantity, 'max:', max);
    if (quantity < max) {
      const newQuantity = quantity + 1;
      console.log('[QuantitySelector] Calling onQuantityChange with:', newQuantity);
      onQuantityChange(newQuantity);
    } else {
      console.log('[QuantitySelector] Cannot increase, already at maximum');
    }
  }, [quantity, max, onQuantityChange]);

  const handleTextChange = (text: string) => {
    const num = parseInt(text, 10);
    if (!isNaN(num) && num >= min && num <= max) {
      onQuantityChange(num);
    } else if (text === '') {
      onQuantityChange(min);
    }
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.selector}>
        <TouchableOpacity
          onPress={handleDecrease}
          style={[styles.button, quantity <= min && styles.buttonDisabled]}
          disabled={quantity <= min}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon
            name="remove"
            size={20}
            color={quantity <= min ? styles.disabledText.color : styles.buttonText.color}
          />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          value={quantity.toString()}
          onChangeText={handleTextChange}
          keyboardType="number-pad"
          selectTextOnFocus
        />
        <TouchableOpacity
          onPress={handleIncrease}
          style={[styles.button, quantity >= max && styles.buttonDisabled]}
          disabled={quantity >= max}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Icon
            name="add"
            size={20}
            color={quantity >= max ? styles.disabledText.color : styles.buttonText.color}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      marginVertical: 16,
    },
    label: {
      fontSize: 12,
      fontWeight: '600',
      color: palette.textSecondary,
      marginBottom: 8,
      letterSpacing: 0.5,
    },
    selector: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: palette.border,
      overflow: 'hidden',
    },
    button: {
      width: 48,
      height: 48,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: palette.background,
    },
    buttonDisabled: {
      opacity: 0.4,
    },
    buttonText: {
      color: palette.text,
    },
    disabledText: {
      color: palette.textSecondary,
    },
    input: {
      flex: 1,
      height: 48,
      textAlign: 'center',
      fontSize: 16,
      fontWeight: '600',
      color: palette.text,
      backgroundColor: palette.surface,
    },
  });
};

export default memo(QuantitySelector);

