import React, {useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
} from 'react-native';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import colors from '../../theme/colors';

interface GoogleButtonProps {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

/**
 * GoogleButton Component
 * RTL-aware Google Sign-In button following Google branding guidelines
 */
const GoogleButton: React.FC<GoogleButtonProps> = ({
  onPress,
  loading = false,
  disabled = false,
}) => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const palette = theme.colors;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const styles = createStyles(theme, isRTL);

  const handlePressIn = () => {
    if (!disabled && !loading) {
      Animated.spring(buttonScale, {
        toValue: 0.97,
        useNativeDriver: true,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (!disabled && !loading) {
      Animated.spring(buttonScale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }).start();
    }
  };

  const isDisabled = loading || disabled;

  return (
    <Animated.View style={{transform: [{scale: buttonScale}]}}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        style={[
          styles.container,
          isDisabled && styles.containerDisabled,
        ]}>
        <View style={[styles.content, isRTL && styles.contentRTL]}>
          {loading ? (
            <ActivityIndicator color={colors.textDark} size="small" />
          ) : (
            <>
              {/* Google Logo */}
              <View style={styles.googleIconContainer}>
                <View style={styles.googleIconPlaceholder}>
                  <Text style={styles.googleIconText}>G</Text>
                </View>
              </View>
              <Text style={[styles.text, isRTL && styles.textRTL]}>
                {t('auth.google.continueWith')}
              </Text>
            </>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const createStyles = (theme: any, isRTL: boolean) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.white,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      borderRadius: 10,
      paddingVertical: 12,
      paddingHorizontal: 18,
      minHeight: 44,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.shadowDark,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    containerDisabled: {
      opacity: 0.6,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    contentRTL: {
      flexDirection: 'row-reverse',
    },
    googleIconContainer: {
      marginRight: isRTL ? 0 : 12,
      marginLeft: isRTL ? 12 : 0,
      justifyContent: 'center',
      alignItems: 'center',
    },
    googleIconPlaceholder: {
      width: 20,
      height: 20,
      borderRadius: 10,
      backgroundColor: '#4285F4',
      justifyContent: 'center',
      alignItems: 'center',
    },
    googleIconText: {
      color: colors.white,
      fontSize: 12,
      fontWeight: '700',
    },
    text: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.textDark,
      letterSpacing: 0.3,
    },
    textRTL: {
      textAlign: 'right',
    },
  });

export default GoogleButton;
