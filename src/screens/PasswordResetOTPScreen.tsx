import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Feather from 'react-native-vector-icons/Feather';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Toast from 'react-native-toast-message';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useTranslation} from 'react-i18next';

import {AuthStackParamList} from '../types';
import colors from '../theme/colors';
import {api} from '../services/api';
import LoadingComponent from '../components/LoadingComponent';

type PasswordResetOTPNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'PasswordResetOTP'
>;

type PasswordResetOTPRouteProp = RouteProp<AuthStackParamList, 'PasswordResetOTP'>;

const logoAssets = [
  require('../Images/appIcons/logo1.png'),
  require('../Images/appIcons/logo2.png'),
  require('../Images/appIcons/logo3.png'),
  require('../Images/appIcons/logo4.png'),
];

const PasswordResetOTPScreen: React.FC = () => {
  const {t} = useTranslation();
  const navigation = useNavigation<PasswordResetOTPNavigationProp>();
  const route = useRoute<PasswordResetOTPRouteProp>();
  const {phoneNumber, otpReference: initialOtpReference, otp: initialOtp} =
    route.params || {};

  const [otpReference, setOtpReference] = useState<string | undefined>(
    initialOtpReference,
  );
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', '']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const logoAnimation = useRef(new Animated.Value(0)).current;
  const heroAnimation = useRef(new Animated.Value(0)).current;
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const logoSource = useMemo(
    () => logoAssets[Math.floor(Math.random() * logoAssets.length)],
    [],
  );

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(heroAnimation, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(logoAnimation, {
        toValue: 1,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, [heroAnimation, logoAnimation]);

  useEffect(() => {
    if (timer > 0 && !canResend) {
      const interval = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer, canResend]);

  useEffect(() => {
    if (initialOtp && initialOtp.length === 6) {
      const otpArray = initialOtp.split('').slice(0, 6);
      setOtp(otpArray);
      setTimeout(() => {
        inputRefs.current[5]?.focus();
      }, 100);
    }
  }, [initialOtp]);

  const handleOtpChange = (value: string, index: number) => {
    if (value.length > 1) {
      const pastedOtp = value.slice(0, 6).split('');
      const newOtp = [...otp];
      pastedOtp.forEach((digit, i) => {
        if (index + i < 6) {
          newOtp[index + i] = digit;
        }
      });
      setOtp(newOtp);
      setError(null);
      const nextIndex = Math.min(index + pastedOtp.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    if (value && !/^\d$/.test(value)) {
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError(null);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (value && index === 5) {
      const fullOtp = newOtp.join('');
      if (fullOtp.length === 6) {
        handleVerifyOtp(fullOtp);
      }
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (otpValue?: string) => {
    const otpToVerify = otpValue || otp.join('');

    if (otpToVerify.length !== 6) {
      setError(t('auth.passwordResetOtp.validation.codeRequired'));
      return;
    }

    if (!otpReference) {
      setError(t('auth.passwordResetOtp.validation.referenceMissing'));
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const response = await api.post('/api/verify-otp', {
        otp: otpToVerify,
        otp_reference: otpReference,
        phone_number: phoneNumber,
        for_password_reset: true,
      });

      const data = response.data;
      const payload = data?.data || data;
      const resetToken =
        payload?.reset_token || payload?.resetToken || payload?.token;

      if (!data?.success) {
        throw new Error(data?.message || t('auth.passwordResetOtp.toast.verificationFailed'));
      }

      if (!resetToken) {
        throw new Error(t('auth.passwordResetOtp.validation.resetTokenMissing'));
      }

      Toast.show({
        type: 'success',
        text1: t('auth.passwordResetOtp.toast.verifiedTitle'),
        text2: t('auth.passwordResetOtp.toast.verifiedMessage'),
      });

      navigation.navigate('ResetPassword', {
        phoneNumber,
        resetToken,
      });
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        t('auth.passwordResetOtp.toast.verificationFailed');
      setError(message);
      Toast.show({
        type: 'error',
        text1: t('auth.passwordResetOtp.toast.verificationFailedTitle'),
        text2: message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend) {
      return;
    }

    try {
      setResending(true);
      const response = await api.post('/api/generate-otp', {
        phone_number: phoneNumber,
      });

      const data = response.data;
      const payload = data?.data || data;
      const newOtpReference =
        payload?.otp_reference || payload?.otpReference || payload?.reference;
      const newOtp = payload?.otp || payload?.code;

      if (!data?.success) {
        throw new Error(data?.message || t('auth.passwordResetOtp.toast.resendFailed'));
      }

      if (newOtpReference) {
        setOtpReference(newOtpReference);
      }

      setTimer(60);
      setCanResend(false);
      setOtp(['', '', '', '', '', '']);
      setError(null);

      if (newOtp && newOtp.length === 6) {
        setOtp(newOtp.split('').slice(0, 6));
      }

      Toast.show({
        type: 'success',
        text1: t('auth.passwordResetOtp.toast.resentTitle'),
        text2: t('auth.passwordResetOtp.toast.resentMessage'),
      });

      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        t('auth.passwordResetOtp.toast.resendFailed');
      setError(message);
      Toast.show({
        type: 'error',
        text1: t('auth.passwordResetOtp.toast.resendFailedTitle'),
        text2: message,
      });
    } finally {
      setResending(false);
    }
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
            <Animated.View
              style={[
                styles.heroSection,
                {
                  opacity: heroAnimation,
                  transform: [
                    {
                      translateY: heroAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [24, 0],
                      }),
                    },
                  ],
                },
              ]}>
              <View style={styles.heroBackdrop}>
                <LinearGradient
                  colors={[colors.overlayWhiteGradientStart, colors.overlayWhiteGradientEnd]}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={[styles.heroBlob, styles.heroBlobLeft]}
                />
                <LinearGradient
                  colors={['rgba(15,103,254,0.5)', 'rgba(252,140,76,0.4)']}
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={[styles.heroBlob, styles.heroBlobRight]}
                />
              </View>
              <View style={styles.heroContent}>
                <View style={styles.heroBadge}>
                  <Feather name="shield" size={16} color={colors.white} />
                  <Text style={styles.heroBadgeText}>
                    {t('auth.passwordResetOtp.badge')}
                  </Text>
                </View>
                <Text style={styles.heroTitle}>{t('auth.passwordResetOtp.title')}</Text>
                <Text style={styles.heroSubtitle}>
                  {t('auth.passwordResetOtp.subtitle', {
                    phoneNumber:
                      phoneNumber || t('auth.passwordResetOtp.yourPhone'),
                  })}
                </Text>
              </View>
            </Animated.View>

            <View style={styles.card}>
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
              <Text style={styles.heading}>{t('auth.passwordResetOtp.heading')}</Text>
              <Text style={styles.subheading}>
                {t('auth.passwordResetOtp.enterCode', {
                  phoneNumber: phoneNumber || t('auth.passwordResetOtp.yourPhone'),
                })}
              </Text>

              <View style={styles.otpContainer}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={ref => (inputRefs.current[index] = ref)}
                    style={[
                      styles.otpInput,
                      digit && styles.otpInputFilled,
                      error && styles.otpInputError,
                    ]}
                    value={digit}
                    onChangeText={value => handleOtpChange(value, index)}
                    onKeyPress={({nativeEvent}) =>
                      handleKeyPress(nativeEvent.key, index)
                    }
                    keyboardType="number-pad"
                    maxLength={1}
                    selectTextOnFocus
                    autoFocus={index === 0 && !initialOtp}
                  />
                ))}
              </View>
              {error && <Text style={styles.errorText}>{error}</Text>}

              <TouchableOpacity
                onPress={() => handleVerifyOtp()}
                disabled={submitting || otp.join('').length !== 6}
                style={[
                  styles.verifyButton,
                  (submitting || otp.join('').length !== 6) &&
                    styles.verifyButtonDisabled,
                ]}>
                <LinearGradient
                  colors={
                    submitting || otp.join('').length !== 6
                      ? [colors.disabled, colors.disabledDark]
                      : [colors.gradientStart, colors.gradientMiddle, colors.gradientEnd]
                  }
                  start={{x: 0, y: 0}}
                  end={{x: 1, y: 1}}
                  style={styles.verifyButtonGradient}>
                  {submitting ? (
                    <View style={styles.buttonContent}>
                      <ActivityIndicator color={colors.white} />
                      <Text style={styles.buttonText}>
                        {t('auth.passwordResetOtp.verifying')}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.buttonText}>
                      {t('auth.passwordResetOtp.verify')}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.resendContainer}>
                <Text style={styles.resendText}>
                  {t('auth.passwordResetOtp.didntReceive')}
                </Text>
                {canResend ? (
                  <TouchableOpacity
                    onPress={handleResendOtp}
                    disabled={resending}
                    style={styles.resendButton}>
                    <Text style={styles.resendButtonText}>
                      {resending
                        ? t('auth.passwordResetOtp.resendLoading')
                        : t('auth.passwordResetOtp.resend')}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.timerText}>
                    {t('auth.passwordResetOtp.resendIn', {seconds: timer})}
                  </Text>
                )}
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <LoadingComponent
          visible={submitting}
          overlay
          showIcon={false}
          message={t('auth.passwordResetOtp.verifyingMessage')}
        />
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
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
    paddingVertical: 40,
    justifyContent: 'center',
  },
  heroSection: {
    marginBottom: 32,
    minHeight: 150,
  },
  heroBackdrop: {
    ...StyleSheet.absoluteFillObject,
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
    left: -10,
  },
  heroBlobRight: {
    bottom: -20,
    right: -30,
  },
  heroContent: {
    padding: 22,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.overlayPrimary,
    marginBottom: 12,
  },
  heroBadgeText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 13,
    letterSpacing: 0.5,
    marginLeft: 6,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 6,
  },
  heroSubtitle: {
    color: colors.backgroundSubtle,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.backgroundLight,
    borderRadius: 32,
    paddingHorizontal: 24,
    paddingVertical: 36,
    shadowColor: colors.shadowDark,
    shadowOffset: {width: 0, height: 20},
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 16,
    borderWidth: 1,
    borderColor: colors.overlayWhiteBorderLight,
  },
  logo: {
    width: 88,
    height: 88,
    alignSelf: 'center',
    marginBottom: 24,
    borderRadius: 10,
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
    marginBottom: 32,
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderWidth: 2,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    backgroundColor: colors.inputBackground,
  },
  otpInputFilled: {
    borderColor: colors.primary,
    backgroundColor: colors.backgroundBlue,
  },
  otpInputError: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  verifyButton: {
    borderRadius: 18,
    shadowColor: colors.shadowDark,
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
    marginTop: 8,
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonGradient: {
    paddingVertical: 18,
    minHeight: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 20,
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
    allowFontScaling: false,
  },
  resendContainer: {
    marginTop: 24,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  resendText: {
    color: colors.textTertiary,
    fontSize: 14,
  },
  resendButton: {
    marginLeft: 4,
  },
  resendButtonText: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  timerText: {
    color: colors.textTertiary,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default PasswordResetOTPScreen;
