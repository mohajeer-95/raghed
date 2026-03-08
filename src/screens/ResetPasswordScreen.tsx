import React, {useMemo, useRef, useState} from 'react';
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

import {AuthStackParamList} from '../types';
import colors from '../theme/colors';
import {api} from '../services/api';
import LoadingComponent from '../components/LoadingComponent';

type ResetPasswordNavigationProp = NativeStackNavigationProp<
  AuthStackParamList,
  'ResetPassword'
>;

type ResetPasswordRouteProp = RouteProp<AuthStackParamList, 'ResetPassword'>;

const logoAssets = [
  require('../Images/appIcons/logo1.png'),
  require('../Images/appIcons/logo2.png'),
  require('../Images/appIcons/logo3.png'),
  require('../Images/appIcons/logo4.png'),
];

const ResetPasswordScreen: React.FC = () => {
  const navigation = useNavigation<ResetPasswordNavigationProp>();
  const route = useRoute<ResetPasswordRouteProp>();
  const {phoneNumber, resetToken} = route.params || {};

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{password?: string; confirmPassword?: string}>({});
  const [submitting, setSubmitting] = useState(false);

  const logoAnimation = useRef(new Animated.Value(0)).current;
  const heroAnimation = useRef(new Animated.Value(0)).current;
  const passwordFocusAnimation = useRef(new Animated.Value(0)).current;
  const confirmFocusAnimation = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  const logoSource = useMemo(
    () => logoAssets[Math.floor(Math.random() * logoAssets.length)],
    [],
  );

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

  const handleFocus = (field: 'password' | 'confirm') => {
    const animationValue = field === 'password' ? passwordFocusAnimation : confirmFocusAnimation;
    Animated.spring(animationValue, {
      toValue: 1,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    }).start();
  };

  const handleBlur = (field: 'password' | 'confirm') => {
    const animationValue = field === 'password' ? passwordFocusAnimation : confirmFocusAnimation;
    Animated.spring(animationValue, {
      toValue: 0,
      friction: 6,
      tension: 60,
      useNativeDriver: true,
    }).start();
  };

  const validate = () => {
    const nextErrors: typeof errors = {};

    if (!password.trim()) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    if (!confirmPassword.trim()) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length) {
      Toast.show({
        type: 'info',
        text1: 'Check your info',
        text2: 'Please fix the highlighted fields.',
      });
      return false;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!resetToken || !phoneNumber) {
      Toast.show({
        type: 'error',
        text1: 'Missing data',
        text2: 'Please restart the reset flow.',
      });
      navigation.navigate('Login');
      return;
    }

    if (!validate()) {
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post('/api/auth/reset-password', {
        reset_token: resetToken,
        phone_number: phoneNumber,
        password,
        password_confirmation: confirmPassword,
      });

      const data = response.data;
      if (!data?.success) {
        throw new Error(data?.message || 'Reset failed. Please try again.');
      }

      Toast.show({
        type: 'success',
        text1: 'Password updated',
        text2: 'You can now log in with your new password.',
      });

      navigation.reset({
        index: 0,
        routes: [{name: 'Login'}],
      });
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || 'Reset failed. Please try again.';
      Toast.show({
        type: 'error',
        text1: 'Reset failed',
        text2: message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleButtonPressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handleButtonPressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start();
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
                  <Feather name="unlock" size={16} color={colors.white} />
                  <Text style={styles.heroBadgeText}>Reset Password</Text>
                </View>
                <Text style={styles.heroTitle}>Create a new password</Text>
                <Text style={styles.heroSubtitle}>
                  Choose a strong password to secure your account.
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
              <Text style={styles.heading}>Set New Password</Text>
              <Text style={styles.subheading}>
                Enter and confirm your new password for {phoneNumber || 'your account'}.
              </Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>New Password</Text>
                <Animated.View
                  style={[
                    styles.inputWrapper,
                    {
                      transform: [
                        {
                          scale: passwordFocusAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 1.02],
                          }),
                        },
                      ],
                      shadowOpacity: errors.password ? 0.2 : 0.08,
                      borderColor: errors.password
                        ? colors.error
                        : password
                        ? colors.primary
                        : 'transparent',
                    },
                  ]}>
                  <Feather
                    name="lock"
                    size={20}
                    color={errors.password ? colors.error : colors.placeholder}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter new password"
                    placeholderTextColor={colors.placeholderLight}
                    secureTextEntry
                    value={password}
                    onChangeText={text => {
                      setPassword(text);
                      setErrors(prev => ({...prev, password: undefined}));
                    }}
                    onFocus={() => handleFocus('password')}
                    onBlur={() => handleBlur('password')}
                    returnKeyType="next"
                  />
                </Animated.View>
                {!!errors.password && (
                  <Text style={styles.inputError}>{errors.password}</Text>
                )}
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Confirm Password</Text>
                <Animated.View
                  style={[
                    styles.inputWrapper,
                    {
                      transform: [
                        {
                          scale: confirmFocusAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: [1, 1.02],
                          }),
                        },
                      ],
                      shadowOpacity: errors.confirmPassword ? 0.2 : 0.08,
                      borderColor: errors.confirmPassword
                        ? colors.error
                        : confirmPassword
                        ? colors.primary
                        : 'transparent',
                    },
                  ]}>
                  <Feather
                    name="check-circle"
                    size={20}
                    color={errors.confirmPassword ? colors.error : colors.placeholder}
                    style={styles.inputIcon}
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Re-enter new password"
                    placeholderTextColor={colors.placeholderLight}
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={text => {
                      setConfirmPassword(text);
                      setErrors(prev => ({...prev, confirmPassword: undefined}));
                    }}
                    onFocus={() => handleFocus('confirm')}
                    onBlur={() => handleBlur('confirm')}
                    returnKeyType="done"
                  />
                </Animated.View>
                {!!errors.confirmPassword && (
                  <Text style={styles.inputError}>{errors.confirmPassword}</Text>
                )}
              </View>

              <Animated.View style={{transform: [{scale: buttonScale}]}}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={handleSubmit}
                  onPressIn={handleButtonPressIn}
                  onPressOut={handleButtonPressOut}
                  disabled={submitting}
                  style={styles.buttonContainer}>
                  <LinearGradient
                    colors={[colors.gradientStart, colors.gradientMiddle, colors.gradientEnd]}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                    style={[
                      styles.button,
                      submitting && {opacity: 0.7},
                    ]}>
                    {submitting ? (
                      <View style={styles.buttonContent}>
                        <ActivityIndicator color={colors.white} />
                        <Text style={styles.buttonText}>Updating...</Text>
                      </View>
                    ) : (
                      <View style={styles.buttonContent}>
                        <Text style={styles.buttonText}>Update Password</Text>
                        <Feather
                          name="arrow-right"
                          color={colors.white}
                          size={18}
                          style={styles.buttonIcon}
                        />
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Return to </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                  <Text style={styles.footerHighlight}>Login</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <LoadingComponent
          visible={submitting}
          overlay
          showIcon={false}
          message="Updating password..."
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
    borderColor: colors.overlayWhiteBorderLight,
    backgroundColor: colors.overlayWhiteBorderSubtle,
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
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2A44',
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: colors.inputBackground,
    shadowColor: colors.shadowDark,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
    borderWidth: 1,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: colors.textDark,
  },
  inputError: {
    marginTop: 6,
    color: colors.error,
    fontSize: 13,
  },
  buttonContainer: {
    borderRadius: 18,
    shadowColor: colors.shadowDark,
    shadowOffset: {width: 0, height: 12},
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 12,
  },
  button: {
    paddingVertical: 18,
    minHeight: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: '700',
    allowFontScaling: false,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 20,
  },
  buttonIcon: {
    marginLeft: 8,
  },
  footer: {
    marginTop: 28,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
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

export default ResetPasswordScreen;
