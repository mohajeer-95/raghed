import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Feather from 'react-native-vector-icons/Feather';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../context/ThemeContext';
import {useNetwork} from '../context/NetworkContext';
import {useLanguage} from '../context/LanguageContext';
import {AppTheme} from '../theme/themes';
import colors from '../theme/colors';

/**
 * NoInternetScreen
 * 
 * Full-screen component displayed when no internet connection is detected.
 * - Prevents app access until connection is restored
 * - Provides retry functionality
 * - Matches app design system
 */
const NoInternetScreen: React.FC = () => {
  const {theme} = useTheme();
  const {isInternetReachable, isChecking, checkConnection} = useNetwork();
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const styles = React.useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const handleRetry = async () => {
    await checkConnection();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <LinearGradient
        colors={
          theme.name === 'dark'
            ? ['#0E1116', '#1A1E24']
            : ['#F6F8FB', '#FFFFFF']
        }
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            
              <Feather name="wifi-off" size={64} color={colors.white} />
            
          </View>

          {/* Title */}
          <Text style={styles.title}>{t('noInternet.title')}</Text>

          {/* Description */}
          <Text style={styles.description}>
            {t('noInternet.description')}
          </Text>

          {/* Retry Button */}
          <TouchableOpacity
            style={styles.retryButton}
            onPress={handleRetry}
            disabled={isChecking}
            activeOpacity={0.8}
          >
            {isChecking ? (
              <ActivityIndicator color={colors.white} size="small" />
            ) : (
              <>
                <Feather 
                  name="refresh-cw" 
                  size={20} 
                  color={colors.white} 
                />
                <Text style={styles.retryButtonText}>{t('noInternet.retry')}</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Additional Info */}
          <View style={styles.infoContainer}>
            <Feather
              name="info"
              size={16}
              color={theme.colors.textSecondary}
            />
            <Text style={styles.infoText}>
              {t('noInternet.info')}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    gradient: {
      flex: 1,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 32,
      width: '100%',
    },
    iconContainer: {
    height: 120,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 32,
    },
    iconGradient: {
      width: 120,
      height: 120,
      borderRadius: 60,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.shadow,
      shadowOpacity: theme.name === 'dark' ? 0.5 : 0.2,
      shadowOffset: {width: 0, height: 8},
      shadowRadius: 16,
      elevation: 8,
    },
    title: {
      fontSize: 28,
      fontWeight: '700',
      color: palette.text,
      textAlign: 'center',
      marginBottom: 16,
    },
    description: {
      fontSize: 16,
      color: palette.textSecondary,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: 40,
      paddingHorizontal: 16,
    },
    retryButton: {
      width: '100%',
      maxWidth: 280,
      alignSelf: 'center',
      marginBottom: 32,
      height: 52,
      borderRadius: 16,
      backgroundColor: colors.gradientStart,
      flexDirection: isRTL ? 'row-reverse' : 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
      gap: 8,
      shadowColor: colors.shadow,
      shadowOpacity: theme.name === 'dark' ? 0.4 : 0.2,
      shadowOffset: {width: 0, height: 4},
      shadowRadius: 8,
      elevation: 4,
    },
    retryButtonText: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.white,
      textAlign: 'center',
    },
    infoContainer: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 24,
    },
    infoText: {
      fontSize: 14,
      color: palette.textSecondary,
      textAlign: 'center',
      flex: 1,
    },
  });
};

export default NoInternetScreen;
