//laith4@example.com
//SecurePassword123
import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import {useTranslation} from 'react-i18next';
import {AuthStackParamList} from '../types';
import colors from '../theme/colors';
import {useAuth} from '../context/AuthContext';
import {useLanguage} from '../context/LanguageContext';
import {useTheme} from '../context/ThemeContext';
import LoadingComponent from '../components/LoadingComponent';
import {SafeAreaView} from 'react-native-safe-area-context';
import AuthTextInput from '../components/auth/AuthTextInput';
import PrimaryButton from '../components/auth/PrimaryButton';
import GoogleButton from '../components/auth/GoogleButton';

type LoginScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'Login'
>;

const logoAssets = [
  require('../Images/appIcons/logo1.png'),
  require('../Images/appIcons/logo2.png'),
  require('../Images/appIcons/logo3.png'),
  require('../Images/appIcons/logo4.png'),
];

const emailRegex =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@(([^<>()[\]\\.,;:\s@"]+\.)+[^<>()[\]\\.,;:\s@"]{2,})$/i;

const LoginScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const [email, setEmail] = useState('laith4@example.com');

  const [password, setPassword] = useState('SecurePassword123');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<{email?: string; password?: string}>({});
  const logoAnimation = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;
  const {login, loginWithGoogle, isAuthenticated} = useAuth();
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const isMountedRef = useRef(true);
  const logoSource = useMemo(
    () => logoAssets[Math.floor(Math.random() * logoAssets.length)],
    [],
  );
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  // Cleanup on unmount - CRITICAL: Stop animations to prevent iOS Fabric crashes
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      // Stop all native driver animations before unmount
      logoAnimation.stopAnimation();
      buttonScale.stopAnimation();
    };
  }, [logoAnimation, buttonScale]);

  // Stop animations when auth changes (prevents crash during navigator transition)
  useEffect(() => {
    if (isAuthenticated) {
      isMountedRef.current = false;
      logoAnimation.stopAnimation();
      buttonScale.stopAnimation();
    }
  }, [isAuthenticated, logoAnimation, buttonScale]);

  React.useEffect(() => {
    Animated.spring(logoAnimation, {
      toValue: 1,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, [logoAnimation]);

  const validateForm = () => {
    const nextErrors: typeof errors = {};
    if (!email.trim()) {
      nextErrors.email = t('auth.login.emailRequired');
    } else if (!emailRegex.test(email.trim())) {
      nextErrors.email = t('auth.login.emailInvalid');
    }

    if (!password.trim()) {
      nextErrors.password = t('auth.login.passwordRequired');
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      Toast.show({
        type: 'info',
        text1: t('auth.login.checkInfo'),
        text2: t('auth.login.fixFields'),
      });
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    // Prevent double taps
    if (submitting) {
      return;
    }

    try {
      setSubmitting(true);
      await login(email, password);
      // Only show success toast if we're still mounted
      if (isMountedRef.current) {
        Toast.show({
          type: 'success',
          text1: t('auth.login.welcomeBack'),
          text2: t('auth.login.redirecting'),
        });
      }
    } catch (error) {
      // If we've already unmounted, just stop
      if (!isMountedRef.current) {
        return;
      }
      const message =
        error instanceof Error ? error.message : t('auth.login.loginFailed');
      Toast.show({
        type: 'error',
        text1: t('auth.login.loginFailed'),
        text2: message,
      });
      setErrors(prev => ({
        ...prev,
        password: t('auth.login.incorrectCredentials'),
      }));
    } finally {
      // Ensure loading state is always reset while mounted
      if (isMountedRef.current) {
        setSubmitting(false);
      }
    }
  };

  const handleForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      await loginWithGoogle();
      // Reset loading state immediately after successful login
      // (before auth state change triggers unmount)
      setGoogleLoading(false);
      // Only update state if component is still mounted
      if (isMountedRef.current) {
        Toast.show({
          type: 'success',
          text1: t('auth.google.success'),
          text2: t('auth.login.redirecting'),
        });
      }
    } catch (error) {
      // Don't show error for user cancellation
      if (error instanceof Error && error.message === 'Sign in cancelled') {
        setGoogleLoading(false);
        return;
      }
      // Only update state if component is still mounted
      if (!isMountedRef.current) {
        setGoogleLoading(false);
        return;
      }
      const message =
        error instanceof Error
          ? error.message
          : t('auth.google.authFailed');
      Toast.show({
        type: 'error',
        text1: t('auth.google.authFailed'),
        text2: message,
      });
      setGoogleLoading(false);
    }
  };

  const clearError = (field: 'email' | 'password') => {
              setErrors(prev => {
                if (!prev[field]) {
                  return prev;
                }
                const next = {...prev};
                delete next[field];
                return next;
              });
  };

  return (
    <SafeAreaView style={styles.safeAreaContainer} edges={['top', 'bottom']}>
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientEnd]}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}
      style={styles.gradientBackground}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.select({ios: 'padding', android: undefined})}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          bounces={false}
          showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            {/* Background Blobs */}
            <View style={styles.cardBackdrop}>
              <LinearGradient
                colors={[colors.overlayWhiteGradientStart, colors.overlayWhiteGradientEnd]}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 1}}
                style={[styles.heroBlob, styles.heroBlobLeft]}
              />
              <LinearGradient
                colors={[colors.overlayPrimaryLight, colors.overlayPrimarySubtle]}
                start={{x: 0, y: 0}}
                end={{x: 1, y: 1}}
                style={[styles.heroBlob, styles.heroBlobRight]}
              />
            </View>
            <Animated.Image
              source={logoSource}
              style={[
                styles.logo,
                {
                  opacity: logoAnimation,
                  transform: [
                    {
                      translateY: logoAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [20, 0],
                      }),
                    },
                    {
                      scale: logoAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.92, 1],
                      }),
                    },
                  ],
                },
              ]}
              resizeMode="contain"
            />
              <Text style={styles.heading}>{t('auth.login.title')}</Text>
            <Text style={styles.subheading}>
                {t('auth.login.subtitle')}
            </Text>

              <AuthTextInput
                label={t('auth.login.email')}
                placeholder={t('auth.login.emailPlaceholder')}
                value={email}
                onChangeText={text => {
                  setEmail(text);
                  clearError('email');
                }}
                icon="mail"
                keyboardType="email-address"
                error={errors.email}
                returnKeyType="next"
              />

              <AuthTextInput
                label={t('auth.login.password')}
                placeholder={t('auth.login.passwordPlaceholder')}
                value={password}
                onChangeText={text => {
                  setPassword(text);
                  clearError('password');
                }}
                icon="lock"
                secureTextEntry
                error={errors.password}
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />

            <TouchableOpacity
              onPress={handleForgotPassword}
                style={[styles.forgotPasswordButton, isRTL && styles.forgotPasswordButtonRTL]}>
                <Text style={styles.forgotPasswordText}>
                  {t('auth.login.forgotPassword')}
                </Text>
            </TouchableOpacity>

              <PrimaryButton
                title={t('auth.login.button')}
                onPress={handleLogin}
                loading={submitting}
                loadingText={t('auth.login.buttonLoading')}
                icon={isRTL ? 'arrow-left' : 'arrow-right'}
              />

              {/* Divider */}
              <View style={[styles.dividerContainer, isRTL && styles.dividerContainerRTL]}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>{t('common.or')}</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Google Sign In Button */}
              <GoogleButton
                onPress={handleGoogleLogin}
                loading={googleLoading}
                disabled={submitting || googleLoading}
              />

              <View style={[styles.footer, isRTL && styles.footerRTL]}>
              <Text style={styles.footerText}>
                  {t('auth.login.noAccount')}{' '}
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
                  <Text style={styles.footerHighlight}>
                    {t('auth.login.signUp')}
                  </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <LoadingComponent
        visible={submitting || googleLoading}
        overlay
        showIcon={false}
        message={submitting ? t('auth.login.buttonLoading') : t('auth.google.signingIn')}
      />
    </LinearGradient>
    </SafeAreaView>
  );
};

const createStyles = (theme: any, isRTL: boolean) =>
  StyleSheet.create({
  safeAreaContainer: {
    flex: 1,
  },
  gradientBackground: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 32,
    justifyContent: 'center',
  },
  cardBackdrop: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    borderRadius: 16,
  },
  heroBlob: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    opacity: 0.7,
  },
  heroBlobLeft: {
    top: -30,
      [isRTL ? 'right' : 'left']: -10,
  },
  heroBlobRight: {
    bottom: -20,
      [isRTL ? 'left' : 'right']: -30,
  },
  card: {
    backgroundColor: colors.backgroundLight,
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 28,
    shadowColor: colors.shadowDark,
    shadowOffset: {width: 0, height: 20},
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 16,
    borderWidth: 1,
    borderColor: colors.overlayWhiteBorderLight,
    position: 'relative',
    overflow: 'hidden',
  },
  logo: {
    width: 100,
    height: 100,
    alignSelf: 'center',
    marginBottom: 20,
    borderRadius: 8,
  },
  heading: {
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
    color: colors.textPrimary,
  },
  subheading: {
    marginTop: 8,
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  forgotPasswordButton: {
    marginTop: -4,
    marginBottom: 28,
    alignSelf: 'flex-end',
  },
    forgotPasswordButtonRTL: {
      alignSelf: 'flex-start',
    },
  forgotPasswordText: {
    color: colors.primary,
    fontWeight: '600',
  },
  footer: {
    marginTop: 28,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
    footerRTL: {
      flexDirection: 'row-reverse',
    },
  footerText: {
    color: colors.textTertiary,
    fontSize: 14,
  },
  footerHighlight: {
    color: colors.primary,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerContainerRTL: {
    flexDirection: 'row-reverse',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.inputBorder,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});

export default LoginScreen;
