import React, {useMemo, useRef, useState, useEffect} from 'react';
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
  Keyboard,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Feather from 'react-native-vector-icons/Feather';
import {useRoute, RouteProp} from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import {useTranslation} from 'react-i18next';
import {AuthStackParamList} from '../types';
import colors from '../theme/colors';
import {useAuth} from '../context/AuthContext';
import {useLanguage} from '../context/LanguageContext';
import {useTheme} from '../context/ThemeContext';
import LoadingComponent from '../components/LoadingComponent';
import {SafeAreaView} from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {api} from '../services/api';
import OTPInput from '../components/auth/OTPInput';
import PrimaryButton from '../components/auth/PrimaryButton';

type OTPVerificationRouteProp = RouteProp<AuthStackParamList, 'OTPVerification'>;

const logoAssets = [
  require('../Images/appIcons/logo1.png'),
  require('../Images/appIcons/logo2.png'),
  require('../Images/appIcons/logo3.png'),
  require('../Images/appIcons/logo4.png'),
];

const OTPVerificationScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const route = useRoute<OTPVerificationRouteProp>();
  const {verifyOTP, isAuthenticated} = useAuth();
  const {otp: initialOtp, otpReference, userId, email, phoneNumber} = route.params || {};

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const logoAnimation = useRef(new Animated.Value(0)).current;
  const isMountedRef = useRef(true);
  const timerIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const logoSource = useMemo(
    () => logoAssets[Math.floor(Math.random() * logoAssets.length)],
    [],
  );
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  // Cleanup on unmount - Stop animations and clear timer
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      logoAnimation.stopAnimation();
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    };
  }, [logoAnimation]);

  // Prevent state updates if authenticated - Stop animations and clear timer
  useEffect(() => {
    if (isAuthenticated) {
      // Dismiss keyboard immediately to prevent Fabric crash
      isMountedRef.current = false;
      logoAnimation.stopAnimation();
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
  }, [isAuthenticated, logoAnimation]);

  useEffect(() => {
    Animated.spring(logoAnimation, {
      toValue: 1,
      friction: 6,
      useNativeDriver: true,
    }).start();
  }, [logoAnimation]);

  // Countdown timer for resend OTP
  useEffect(() => {
    if (timer > 0 && !canResend && isMountedRef.current) {
      timerIntervalRef.current = setInterval(() => {
        if (!isMountedRef.current) {
          if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
          }
          return;
        }
        setTimer(prev => {
          if (prev <= 1) {
            setCanResend(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        if (timerIntervalRef.current) {
          clearInterval(timerIntervalRef.current);
          timerIntervalRef.current = null;
        }
      };
    }
  }, [timer, canResend]);

  // Removed auto-fill and auto-submit functionality

  const handleVerifyOtp = async (otpValue?: string) => {
    const otpToVerify = otpValue || otp.join('');
    
    if (otpToVerify.length !== 6) {
      setError(t('auth.otpVerification.codeRequired'));
      return;
    }

    if (!otpReference) {
      setError(t('auth.otpVerification.referenceMissing'));
      return;
    }

    // Prevent duplicate submissions
    if (submitting) {
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      if (!phoneNumber) {
        throw new Error(t('auth.otpVerification.phoneMissing'));
      }

      await verifyOTP(otpToVerify, otpReference, phoneNumber, false);

      // Reset loading state immediately after successful verification
      // (before auth state change triggers unmount)
      setSubmitting(false);
      
      // Only update state if component is still mounted
      if (isMountedRef.current) {
        Toast.show({
          type: 'success',
          text1: t('auth.otpVerification.accountVerified'),
          text2: t('auth.otpVerification.welcome'),
        });
      }
      // Do not manually reset navigation here.
      // `verifyOTP` sets `isAuthenticated=true`, and `App.tsx` owns the root reset to Main.
    } catch (error: any) {
      // Only update state if component is still mounted
      if (!isMountedRef.current) {
        setSubmitting(false);
        return;
      }
      console.error('[OTP] Verification error:', error);
      const errorMessage = error?.response?.data?.message || error?.message || t('auth.otpVerification.verificationFailed');
      setError(errorMessage);
      Toast.show({
        type: 'error',
        text1: t('auth.otpVerification.verificationFailed'),
        text2: errorMessage,
      });
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend || !phoneNumber) {
      return;
    }

    try {
      setResending(true);

      const formattedPhoneNumber = phoneNumber.startsWith('+') 
        ? phoneNumber 
        : `+${phoneNumber}`;

      const response = await api.post(
        '/api/generate-otp',
        {
          phone_number: formattedPhoneNumber,
        }
      );

      const data = response.data;

      if (data?.success) {
        // Only update state if component is still mounted
        if (isMountedRef.current) {
          Toast.show({
            type: 'success',
            text1: t('auth.otpVerification.otpResent'),
            text2: t('auth.otpVerification.checkPhone'),
          });
          setTimer(60);
          setCanResend(false);
          setOtp(['', '', '', '', '', '']);
          setError(null);
        }
      } else {
        throw new Error(data?.message || t('auth.errors.requestFailed'));
      }
    } catch (error: any) {
      // Only update state if component is still mounted
      if (!isMountedRef.current) return;
      console.error('[OTP] Resend error:', error);
      
      let errorMessage = t('auth.errors.requestFailed');
      if (error?.isNetworkError) {
        errorMessage = t('auth.errors.networkError');
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      Toast.show({
        type: 'error',
        text1: t('auth.otpVerification.resendFailed'),
        text2: errorMessage,
      });
    } finally {
      if (isMountedRef.current) {
        setResending(false);
      }
    }
  };

  const displayPhone = phoneNumber || 'your phone';
  const subtitleText = phoneNumber 
    ? t('auth.otpVerification.subtitle', {phoneNumber: displayPhone})
    : t('auth.otpVerification.subtitleDefault');
  const heroSubtitleText = phoneNumber
    ? t('auth.otpVerification.codeSentTo', {phoneNumber: displayPhone})
    : t('auth.otpVerification.codeSentToDefault');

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
              <Text style={styles.heading}>
                {t('auth.otpVerification.title')}
              </Text>
              <Text style={styles.subheading}>
                {subtitleText}
              </Text>

              {/* Debug: Show OTP code */}
              {initialOtp && (
                <View style={styles.debugContainer}>
                  <Text style={styles.debugLabel}>Debug OTP Code:</Text>
                  <Text style={styles.debugCode}>{initialOtp}</Text>
                </View>
              )}

              <OTPInput
                length={6}
                value={otp}
                onChange={setOtp}
                error={error || undefined}
                autoFocus={true}
                onComplete={(otpString) => {
                  // Auto-submit when last digit is entered
                  if (otpString.length === 6 && !submitting) {
                    handleVerifyOtp(otpString);
                  }
                }}
              />

              <PrimaryButton
                title={t('auth.otpVerification.button')}
                onPress={() => handleVerifyOtp()}
                loading={submitting}
                disabled={otp.join('').length !== 6}
                loadingText={t('auth.otpVerification.buttonLoading')}
              />

              <View style={[styles.resendContainer, isRTL && styles.resendContainerRTL]}>
                <Text style={styles.resendText}>
                  {t('auth.otpVerification.didntReceive')}{' '}
                </Text>
                {canResend ? (
                  <TouchableOpacity
                    onPress={handleResendOtp}
                    disabled={resending}
                    style={styles.resendButton}>
                    <Text style={styles.resendButtonText}>
                      {resending ? t('auth.otpVerification.resendLoading') : t('auth.otpVerification.resend')}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={styles.timerText}>
                    {t('auth.otpVerification.resendIn', {seconds: timer})}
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
          message={t('auth.otpVerification.buttonLoading')}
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
    marginBottom: 32,
  },
  resendContainer: {
    marginTop: 24,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
    resendContainerRTL: {
      flexDirection: 'row-reverse',
    },
  resendText: {
    color: colors.textTertiary,
    fontSize: 14,
  },
  resendButton: {
      marginLeft: isRTL ? 0 : 4,
      marginRight: isRTL ? 4 : 0,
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
  debugContainer: {
    backgroundColor: colors.backgroundBlue || '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary || '#0F67FE',
  },
  debugLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 4,
  },
  debugCode: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary || '#0F67FE',
    letterSpacing: 4,
  },
});

export default OTPVerificationScreen;
