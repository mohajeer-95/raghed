import React, {useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Feather from 'react-native-vector-icons/Feather';
import {useLanguage} from '../../context/LanguageContext';
import colors from '../../theme/colors';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  loadingText?: string;
}

/**
 * PrimaryButton Component
 * RTL-aware primary action button with loading state
 */
const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  loadingText,
}) => {
  const {isRTL} = useLanguage();
  const buttonScale = useRef(new Animated.Value(1)).current;
  const styles = createStyles(isRTL);

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
  };

  const isDisabled = loading || disabled;

  return (
    <Animated.View style={[styles.wrapper, {transform: [{scale: buttonScale}]}]}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={styles.container}>
        <LinearGradient
          colors={
            isDisabled
              ? [colors.disabled, colors.disabledDark]
              : [colors.gradientStart, colors.gradientMiddle, colors.gradientEnd]
          }
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={[styles.button, isDisabled && styles.buttonDisabled]}>
          {loading ? (
            <View style={styles.content}>
              <ActivityIndicator color={colors.white} size="small" />
              {loadingText && (
                <Text style={styles.text}>{loadingText}</Text>
              )}
            </View>
          ) : (
            <View style={[styles.content, isRTL && styles.contentRTL]}>
              {icon && !isRTL && (
                <Feather name={icon} color={colors.white} size={18} style={styles.icon} />
              )}
              <Text style={styles.text}>{title}</Text>
              {icon && isRTL && (
                <Feather name={icon} color={colors.white} size={18} style={styles.icon} />
              )}
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

const createStyles = (isRTL: boolean) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
      alignSelf: 'stretch',
    },
    container: {
      alignSelf: 'stretch',
      width: '100%',
      borderRadius: 10,
      overflow: 'hidden',
      shadowColor: colors.shadowDark,
      shadowOffset: {width: 0, height: 12},
      shadowOpacity: 0.2,
      shadowRadius: 20,
      elevation: 12,
    },
    button: {
      paddingVertical: 0,
      paddingHorizontal: 18,
      minHeight: 52,
      height: 52,
      width: '100%',
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonDisabled: {
      opacity: 0.7,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      flex: 1,
    },
    contentRTL: {
      flexDirection: 'row-reverse',
    },
    text: {
      color: colors.white,
      fontSize: 18,
      fontWeight: '700',
      lineHeight: 24,
      includeFontPadding: false,
      textAlignVertical: 'center',
      allowFontScaling: false,
    },
    icon: {
      marginHorizontal: 8,
      alignSelf: 'center',
    },
  });

export default PrimaryButton;
