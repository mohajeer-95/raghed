import React, {useRef} from 'react';
import {View, Text, TextInput, StyleSheet, Animated} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import colors from '../../theme/colors';

interface AuthTextInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  icon?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numeric';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  returnKeyType?: 'done' | 'next' | 'go' | 'search' | 'send';
  onSubmitEditing?: () => void;
  error?: string;
  onFocus?: () => void;
  onBlur?: () => void;
  editable?: boolean;
  maxLength?: number;
}

/**
 * AuthTextInput Component
 * RTL-aware text input with icon, label, and error handling
 */
const AuthTextInput: React.FC<AuthTextInputProps> = ({
  label,
  placeholder,
  value,
  onChangeText,
  icon,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  returnKeyType = 'next',
  onSubmitEditing,
  error,
  onFocus,
  onBlur,
  editable = true,
  maxLength,
}) => {
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const styles = createStyles(theme, isRTL);
  const focusAnimation = useRef(new Animated.Value(0)).current;
  const [isFocused, setIsFocused] = React.useState(false);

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
        {icon && (
          <Feather
            name={icon}
            size={20}
            color={isFocused ? colors.primary : colors.placeholder}
            style={[styles.icon, isRTL && styles.iconRTL]}
          />
        )}
        <TextInput
          style={[styles.input, isRTL && styles.inputRTL]}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholderLight}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={handleFocus}
          onBlur={handleBlur}
          editable={editable}
          maxLength={maxLength}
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

export default AuthTextInput;
