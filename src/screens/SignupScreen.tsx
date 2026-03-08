import React, {useMemo, useRef, useState} from 'react';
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
import Feather from 'react-native-vector-icons/Feather';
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
import PhoneInput from '../components/auth/PhoneInput';
import PrimaryButton from '../components/auth/PrimaryButton';
//import GoogleButton from '../components/auth/GoogleButton';
import GoogleButton from '../components/auth/GoogleButton';
import {useNavigationGuard} from '../utils/navigationGuard';

type SignupScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'Signup'
>;

const logoAssets = [
  require('../Images/appIcons/logo1.png'),
  require('../Images/appIcons/logo2.png'),
  require('../Images/appIcons/logo3.png'),
  require('../Images/appIcons/logo4.png'),
];

const emailRegex =
  /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@(([^<>()[\]\\.,;:\s@"]+\.)+[^<>()[\]\\.,;:\s@"]{2,})$/i;

import {phoneRegex} from '../components/auth/PhoneInput';

const SignupScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phoneNumber?: string;
    password?: string;
  }>({});
  const logoAnimation = useRef(new Animated.Value(0)).current;
  const {signup, signupWithGoogle} = useAuth();
  const navigation = useNavigation<SignupScreenNavigationProp>();
  const {isNavigating, handleNavigation} = useNavigationGuard();
  const logoSource = useMemo(
    () => logoAssets[Math.floor(Math.random() * logoAssets.length)],
    [],
  );
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  React.useEffect(() => {
    Animated.spring(logoAnimation, {
      toValue: 1,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, [logoAnimation]);

  const validateForm = () => {
    const nextErrors: typeof errors = {};
    if (!name.trim()) {
      nextErrors.name = t('auth.signup.nameRequired');
    }

    if (!email.trim()) {
      nextErrors.email = t('auth.signup.emailRequired');
    } else if (!emailRegex.test(email.trim())) {
      nextErrors.email = t('auth.signup.emailInvalid');
    }

    if (!phoneNumber.trim()) {
      nextErrors.phoneNumber = t('auth.signup.phoneRequired');
    } else if (!phoneRegex.test(phoneNumber.trim())) {
      nextErrors.phoneNumber = t('auth.signup.phoneInvalid');
    }

    if (!password.trim()) {
      nextErrors.password = t('auth.signup.passwordRequired');
    } else if (password.length < 6) {
      nextErrors.password = t('auth.signup.passwordMinLength');
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      Toast.show({
        type: 'info',
        text1: t('auth.signup.checkInfo'),
        text2: t('auth.signup.fixFields'),
      });
      return false;
    }
    return true;
  };

  const handleSignup = async () => {
    if (!validateForm()) {
      return;
    }

    // Prevent double taps
    if (submitting || isNavigating) {
      return;
    }

    handleNavigation(async () => {
      try {
        setSubmitting(true);
        const result = await signup(name, email, phoneNumber, password);
        Toast.show({
          type: 'success',
          text1: t('auth.signup.accountCreated'),
          text2: t('auth.signup.verifyOTP'),
        });
        navigation.navigate('OTPVerification', {
          otp: result.otp,
          otpReference: result.otpReference,
          userId: result.userId,
          email: email,
          phoneNumber: phoneNumber,
        });
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : t('auth.signup.signupFailed');
        Toast.show({
          type: 'error',
          text1: t('auth.signup.signupFailed'),
          text2: message,
        });
      } finally {
        setSubmitting(false);
      }
    });
  };

  const handleGoogleSignup = async () => {
    try {
      setGoogleLoading(true);
      await signupWithGoogle();
      Toast.show({
        type: 'success',
        text1: t('auth.google.success'),
        text2: t('auth.signup.accountCreated'),
      });
    } catch (error) {
      // Don't show error for user cancellation
      if (error instanceof Error && error.message === 'Sign in cancelled') {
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
    } finally {
      setGoogleLoading(false);
    }
  };

  const clearError = (field: keyof typeof errors) => {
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
              <Text style={styles.heading}>{t('auth.signup.title')}</Text>
              <Text style={styles.subheading}>
                {t('auth.signup.subtitle')}
              </Text>

              <AuthTextInput
                label={t('auth.signup.fullName')}
                placeholder={t('auth.signup.fullNamePlaceholder')}
                value={name}
                onChangeText={text => {
                  setName(text);
                  clearError('name');
                }}
                icon="user"
                autoCapitalize="words"
                error={errors.name}
                returnKeyType="next"
              />

              <AuthTextInput
                label={t('auth.signup.email')}
                placeholder={t('auth.signup.emailPlaceholder')}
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

              <PhoneInput
                label={t('auth.signup.phoneNumber')}
                placeholder={t('auth.signup.phoneNumberPlaceholder')}
                value={phoneNumber}
                onChangeText={text => {
                  setPhoneNumber(text);
                  clearError('phoneNumber');
                }}
                error={errors.phoneNumber}
                returnKeyType="next"
              />

              <AuthTextInput
                label={t('auth.signup.password')}
                placeholder={t('auth.signup.passwordPlaceholder')}
                value={password}
                onChangeText={text => {
                  setPassword(text);
                  clearError('password');
                }}
                icon="lock"
                secureTextEntry
                error={errors.password}
                returnKeyType="done"
                onSubmitEditing={handleSignup}
              />

              <PrimaryButton
                title={t('auth.signup.button')}
                  onPress={handleSignup}
                loading={submitting}
                loadingText={t('auth.signup.buttonLoading')}
                icon={isRTL ? 'arrow-left' : 'arrow-right'}
              />

              {/* Divider */}
              <View style={[styles.dividerContainer, isRTL && styles.dividerContainerRTL]}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>{t('common.or')}</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Google Sign Up Button */}
              <GoogleButton
                onPress={handleGoogleSignup}
                loading={googleLoading}
                disabled={submitting || googleLoading}
              />

              <View style={[styles.footer, isRTL && styles.footerRTL]}>
                <Text style={styles.footerText}>
                  {t('auth.signup.hasAccount')}{' '}
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.footerHighlight}>
                    {t('auth.signup.login')}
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
          message={submitting ? t('auth.signup.buttonLoading') : t('auth.google.signingIn')}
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

export default SignupScreen;
