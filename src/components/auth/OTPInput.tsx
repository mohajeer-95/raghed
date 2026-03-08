import React, {useRef, useEffect, useCallback} from 'react';
import {View, TextInput, StyleSheet, Text} from 'react-native';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import colors from '../../theme/colors';

interface OTPInputProps {
  length?: number;
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
  autoFocus?: boolean;
  onComplete?: (otp: string) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({
  length = 6,
  value,
  onChange,
  error,
  autoFocus = false,
  onComplete,
}) => {
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const styles = createStyles(theme, isRTL);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  useEffect(() => {
    if (autoFocus && inputRefs.current[0]) {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [autoFocus]);

  const handleChange = (text: string, index: number) => {
    if (text.length > 1) {
      const pastedOtp = text.slice(0, length).split('');
      const newOtp = [...value];
      pastedOtp.forEach((digit, i) => {
        if (index + i < length) {
          newOtp[index + i] = digit;
        }
      });
      onChange(newOtp);
      const nextIndex = Math.min(index + pastedOtp.length, length - 1);
      inputRefs.current[nextIndex]?.focus();
      const otpString = newOtp.join('');
      if (otpString.length === length && onComplete) {
        setTimeout(() => onComplete(otpString), 100);
      }
      return;
    }

    if (text && !/^\d$/.test(text)) {
      return;
    }

    const newOtp = [...value];
    newOtp[index] = text;
    onChange(newOtp);

    if (text && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    } else if (text && index === length - 1) {
      const otpString = newOtp.join('');
      if (otpString.length === length && onComplete) {
        setTimeout(() => onComplete(otpString), 100);
      }
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.otpContainer, isRTL && styles.otpContainerRTL]}>
        {Array.from({length}).map((_, index) => (
          <TextInput
            key={index}
            ref={ref => (inputRefs.current[index] = ref)}
            style={[
              styles.input,
              value[index] && styles.inputFilled,
              error && styles.inputError,
            ]}
            value={value[index] || ''}
            onChangeText={text => handleChange(text, index)}
            onKeyPress={({nativeEvent}) => handleKeyPress(nativeEvent.key, index)}
            keyboardType="number-pad"
            maxLength={1}
            selectTextOnFocus
            autoFocus={autoFocus && index === 0}
            textAlign="center"
          />
        ))}
      </View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const createStyles = (theme: any, isRTL: boolean) =>
  StyleSheet.create({
    container: {
      marginBottom: 16,
      paddingHorizontal: 16,
    },
    otpContainer: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 8,
    },
    otpContainerRTL: {
      flexDirection: 'row-reverse',
    },
    input: {
      width: 42,
      height: 50,
      borderWidth: 2,
      borderColor: colors.inputBorder,
      borderRadius: 12,
      textAlign: 'center',
      fontSize: 22,
      fontWeight: '700',
      color: colors.textPrimary,
      backgroundColor: colors.inputBackground,
    },
    inputFilled: {
      borderColor: colors.primary,
      backgroundColor: colors.backgroundBlue,
    },
    inputError: {
      borderColor: colors.error,
    },
    error: {
      marginTop: 8,
      color: colors.error,
      fontSize: 14,
      textAlign: 'center',
    },
  });

export default OTPInput;
