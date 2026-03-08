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
import {SafeAreaView} from 'react-native-safe-area-context';
import {AuthStackParamList} from '../types';
import colors from '../theme/colors';
import {api} from '../services/api';
import {useLanguage} from '../context/LanguageContext';
import {useTheme} from '../context/ThemeContext';
import LoadingComponent from '../components/LoadingComponent';
import PhoneInput, {phoneRegex} from '../components/auth/PhoneInput';
import PrimaryButton from '../components/auth/PrimaryButton';

type ForgotPasswordScreenNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'ForgotPassword'
>;

const logoAssets = [
  require('../Images/appIcons/logo1.png'),
  require('../Images/appIcons/logo2.png'),
  require('../Images/appIcons/logo3.png'),
  require('../Images/appIcons/logo4.png'),
];

const ForgotPasswordScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const navigation = useNavigation<ForgotPasswordScreenNavigationProp>();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logoAnimation = useRef(new Animated.Value(0)).current;
  const heroAnimation = useRef(new Animated.Value(0)).current;

  const logoSource = useMemo(
    () => logoAssets[Math.floor(Math.random() * logoAssets.length)],
    [],
  );
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  React.useEffect(() => {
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

  const validate = () => {
    if (!phoneNumber.trim()) {
      setError(t('auth.forgotPassword.phoneRequired'));
      Toast.show({
        type: 'info',
        text1: t('auth.forgotPassword.checkInfo'),
        text2: t('auth.forgotPassword.enterPhone'),
      });
      return false;
    }

    if (!phoneRegex.test(phoneNumber.trim())) {
      setError(t('auth.forgotPassword.phoneInvalid'));
      Toast.show({
        type: 'info',
        text1: t('auth.forgotPassword.invalidPhone'),
        text2: t('auth.forgotPassword.phoneFormat'),
      });
      return false;
    }

    setError(null);
    return true;
  };

  // PhoneInput already handles formatting with country code

  const handleSubmit = async () => {
    if (!validate()) {
      return;
    }

    try {
      setSubmitting(true);
      // PhoneInput already formats with +966, use as is
      const formattedPhone = phoneNumber.trim();

      const response = await api.post('/api/generate-otp', {
        phone_number: formattedPhone,
      });

      const data = response.data;
      const payload = data?.data || data;
      const otpReference =
        payload?.otp_reference || payload?.otpReference || payload?.reference;
      const otp = payload?.otp || payload?.code;

      if (!data?.success) {
        throw new Error(data?.message || t('auth.errors.requestFailed'));
      }

      if (!otpReference) {
        throw new Error(t('auth.otpVerification.referenceMissing'));
      }

      Toast.show({
        type: 'success',
        text1: t('auth.forgotPassword.codeSent'),
        text2: t('auth.forgotPassword.checkPhone'),
      });

      navigation.navigate('PasswordResetOTP', {
        phoneNumber: formattedPhone,
        otpReference,
        otp,
      });
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || t('auth.errors.requestFailed');
      setError(message);
      Toast.show({
        type: 'error',
        text1: t('auth.forgotPassword.sendFailed'),
        text2: message,
      });
    } finally {
      setSubmitting(false);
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
                <View style={[styles.heroBadge, isRTL && styles.heroBadgeRTL]}>
                  <Feather name="lock" size={16} color={colors.white} />
                  <Text style={styles.heroBadgeText}>
                    {t('auth.forgotPassword.title')}
                  </Text>
                </View>
                <Text style={styles.heroTitle}>
                  Reset your password
                </Text>
                <Text style={styles.heroSubtitle}>
                  Enter your phone number to reset your password and continue shopping with Rageed.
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
              <Text style={styles.heading}>
                {t('auth.forgotPassword.title')}
              </Text>
              <Text style={styles.subheading}>
                {t('auth.forgotPassword.subtitle')}
              </Text>

              <PhoneInput
                label={t('auth.forgotPassword.phoneNumber')}
                placeholder={t('auth.forgotPassword.phoneNumberPlaceholder')}
                value={phoneNumber}
                onChangeText={text => {
                  setPhoneNumber(text);
                  setError(null);
                }}
                error={error || undefined}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />

              <PrimaryButton
                title={t('auth.forgotPassword.button')}
                  onPress={handleSubmit}
                loading={submitting}
                loadingText={t('auth.forgotPassword.buttonLoading')}
                icon={isRTL ? 'arrow-left' : 'arrow-right'}
              />

              <View style={[styles.footer, isRTL && styles.footerRTL]}>
                <Text style={styles.footerText}>
                  {t('auth.forgotPassword.rememberedPassword')}{' '}
                </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.footerHighlight}>
                    {t('auth.forgotPassword.backToLogin')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <LoadingComponent
          visible={submitting}
          overlay
          showIcon={false}
          message={t('auth.forgotPassword.buttonLoading')}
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
      [isRTL ? 'right' : 'left']: -10,
  },
  heroBlobRight: {
    bottom: -20,
      [isRTL ? 'left' : 'right']: -30,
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
      alignSelf: isRTL ? 'flex-end' : 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.overlayPrimary,
    marginBottom: 12,
  },
    heroBadgeRTL: {
      flexDirection: 'row-reverse',
    },
  heroBadgeText: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 13,
    letterSpacing: 0.5,
      marginLeft: isRTL ? 0 : 6,
      marginRight: isRTL ? 6 : 0,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.white,
    marginBottom: 6,
      textAlign: isRTL ? 'right' : 'left',
  },
  heroSubtitle: {
    color: colors.backgroundSubtle,
    fontSize: 15,
    lineHeight: 22,
      textAlign: isRTL ? 'right' : 'left',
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
});

export default ForgotPasswordScreen;
