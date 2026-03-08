import React, {useRef} from 'react';
import {View, Text, TextInput, StyleSheet, Animated} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import colors from '../../theme/colors';

const PHONE_COUNTRY_CODE = '+966';
const phoneRegex = /^\+?[0-9]{7,15}$/;

interface PhoneInputProps {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  returnKeyType?: 'done' | 'next' | 'go' | 'search' | 'send';
  onSubmitEditing?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  editable?: boolean;
}

/**
 * PhoneInput Component
 * RTL-aware phone input with Saudi Arabia country code (+966) support
 * Automatically adds country code if not present
 */
const PhoneInput: React.FC<PhoneInputProps> = ({
  label,
  placeholder = PHONE_COUNTRY_CODE + ' 50 123 4567',
  value,
  onChangeText,
  error,
  returnKeyType = 'next',
  onSubmitEditing,
  onFocus,
  onBlur,
  editable = true,
}) => {
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const styles = createStyles(theme, isRTL);
  const focusAnimation = useRef(new Animated.Value(0)).current;
  const [isFocused, setIsFocused] = React.useState(false);
  const phoneInputRef = useRef<TextInput>(null);

  const handleFocus = () => {
    setIsFocused(true);
    Animated.spring(focusAnimation, {
      toValue: 1,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    }).start();
    onFocus?.();
  };

  const handleBlur = () => {
    setIsFocused(false);
    Animated.spring(focusAnimation, {
      toValue: 0,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    }).start();
    onBlur?.();
  };

  const handlePhoneChange = (text: string) => {
    // Remove any existing country code to avoid duplication
    if (text.startsWith(PHONE_COUNTRY_CODE)) {
      // Already has country code, just use it as is
      onChangeText(text);
      return;
    }

    // If starts with + but not +966, remove it first
    if (text.startsWith('+') && !text.startsWith(PHONE_COUNTRY_CODE)) {
      text = text.substring(1);
    }

    // Auto-add country code if not present
    if (text) {
      if (text.startsWith('0')) {
        // Remove leading 0 and add country code
        text = PHONE_COUNTRY_CODE + text.slice(1);
      } else if (text.startsWith('966')) {
        // Already has 966 without +, add + prefix
        text = PHONE_COUNTRY_CODE + text.substring(3);
      } else if (!text.startsWith(PHONE_COUNTRY_CODE)) {
        // Add country code if not present
        text = PHONE_COUNTRY_CODE + text;
      }
    }
    onChangeText(text);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Animated.View
        style={[
          styles.inputWrapper,
          {
            transform: [
              {
                scale: focusAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.02],
                }),
              },
            ],
            shadowOpacity: isFocused ? 0.2 : 0.08,
            borderColor: error
              ? colors.error
              : isFocused
              ? colors.primary
              : 'transparent',
          },
        ]}>
        <Feather
          name="phone"
          size={20}
          color={isFocused ? colors.primary : colors.placeholder}
          style={[styles.icon, isRTL && styles.iconRTL]}
        />
        <View style={styles.countryCodeContainer}>
          <Text style={styles.countryCode}>{PHONE_COUNTRY_CODE}</Text>
        </View>
        <TextInput
          ref={phoneInputRef}
          style={[styles.input, isRTL && styles.inputRTL]}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholderLight}
          value={value}
          onChangeText={handlePhoneChange}
          keyboardType="phone-pad"
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={handleFocus}
          onBlur={handleBlur}
          editable={editable}
          textAlign={isRTL ? 'right' : 'left'}
        />
      </Animated.View>
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const createStyles = (theme: any, isRTL: boolean) =>
  StyleSheet.create({
    container: {
      marginBottom: 14,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textLabel,
      marginBottom: 8,
      textAlign: isRTL ? 'right' : 'left',
    },
    inputWrapper: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 14,
      borderRadius: 10,
      backgroundColor: colors.inputBackground,
      shadowColor: colors.shadowDark,
      shadowOffset: {width: 0, height: 8},
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 6,
      borderWidth: 1,
      minHeight: 40,
    },
    icon: {
      marginRight: 12,
    },
    iconRTL: {
      marginRight: 0,
      marginLeft: 12,
    },
    countryCodeContainer: {
      paddingRight: isRTL ? 0 : 8,
      paddingLeft: isRTL ? 8 : 0,
      borderRightWidth: isRTL ? 0 : 1,
      borderLeftWidth: isRTL ? 1 : 0,
      borderColor: colors.inputBorder,
      marginRight: isRTL ? 0 : 8,
      marginLeft: isRTL ? 8 : 0,
    },
    countryCode: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.textDark,
    },
    input: {
      flex: 1,
      fontSize: 16,
      color: colors.textDark,
    },
    inputRTL: {
      textAlign: 'right',
    },
    error: {
      marginTop: 6,
      color: colors.error,
      fontSize: 13,
      textAlign: isRTL ? 'right' : 'left',
    },
  });

export default PhoneInput;
export {PHONE_COUNTRY_CODE, phoneRegex};

