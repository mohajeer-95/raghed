import React, {useEffect, useMemo, useRef} from 'react';
import {
  Animated,
  StatusBar,
  StyleSheet,
  Text,
  View,
  Easing,
  Image,
  ImageSourcePropType,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import {SafeAreaView} from 'react-native-safe-area-context';
import colors from '../theme/colors';

type SplashScreenProps = {
  duration?: number;
  onFinish?: () => void;
};

const SplashScreen: React.FC<SplashScreenProps> = ({
  duration = 2600,
  onFinish,
}) => {
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const pulseValue = useRef(new Animated.Value(0)).current;

  // Image dimensions: 1024 × 450 pixels (aspect ratio: ~2.275:1)
  const IMAGE_ASPECT_RATIO = 1024 / 450; // ~2.275
  const screenWidth = Dimensions.get('window').width;
  const maxImageWidth = screenWidth * 0.5; // 70% of screen width
  const imageWidth = Math.min(maxImageWidth, 280); // Max 280px
  const imageHeight = imageWidth / IMAGE_ASPECT_RATIO;

  // Container sizes with padding for badge effect
  const badgePadding = 20;
  const badgeWidth = imageWidth + badgePadding;
  const badgeHeight = imageHeight + badgePadding;
  const containerSize = Math.max(badgeWidth, badgeHeight) + 10; // Extra space for pulse circle

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoScale, {
          toValue: 1,
          duration: 900,
          easing: Easing.out(Easing.exp),
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 700,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    const pulseAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseValue, {
          toValue: 1,
          duration: 1500,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(pulseValue, {
          toValue: 0,
          duration: 1500,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    pulseAnimation.start();

    const timeout = setTimeout(() => {
      onFinish?.();
    }, duration);

    return () => {
      pulseAnimation.stop();
      clearTimeout(timeout);
    };
  }, [duration, logoOpacity, logoScale, onFinish, pulseValue, taglineOpacity]);

  const logoSource: ImageSourcePropType = useMemo(() => {
    const logos = [
      require('../Images/appIcons/logo1.png'),
      require('../Images/appIcons/logo2.png'),
      require('../Images/appIcons/logo3.png'),
      require('../Images/appIcons/logo4.png'),
    ];
    const randomIndex = Math.floor(Math.random() * logos.length);
    return logos[randomIndex];
  }, []);

  const taglineText: string = useMemo(() => {
    const taglines = [
      'Fresh groceries delivered to your door',
      'Shop smarter, live better',
      'Your favorite products, delivered',
      'Shop with ease, delivered with care',
      'Quality products at your fingertips',
      'Convenient shopping, fast delivery',
    ];
    const randomIndex = Math.floor(Math.random() * taglines.length);
    return taglines[randomIndex];
  }, []);

  const pulseStyle = useMemo(
    () => ({
      transform: [
        {
          scale: pulseValue.interpolate({
            inputRange: [0, 1],
            outputRange: [1, 1.35],
          }),
        },
      ],
      opacity: pulseValue.interpolate({
        inputRange: [0, 1],
        outputRange: [0.35, 0],
      }),
    }),
    [pulseValue],
  );

  return (
    <LinearGradient
      colors={[colors.primary, colors.secondary]}
      start={{x: 0, y: 0}}
      end={{x: 1, y: 1}}
      style={styles.gradient}>
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View
            style={[
              styles.logoContainer,
              {
                width: containerSize,
                height: containerSize,
              },
            ]}>
            <Animated.View
              style={[
                styles.pulseCircle,
                pulseStyle,
                {
                  width: containerSize + 20,
                  height: containerSize + 20,
                  borderRadius: (containerSize + 20) / 2,
                },
              ]}
            />
            <Animated.View
              style={[
                styles.logoBadge,
                {
                  width: badgeWidth,
                  height: badgeHeight,
                  borderRadius: 20,
                  opacity: logoOpacity,
                  transform: [{scale: logoScale}],
                },
              ]}>
              <Image
                source={logoSource}
                style={[
                  styles.logoImage,
                  {
                    width: imageWidth,
                    height: imageHeight,
                  },
                ]}
                resizeMode="contain"
              />
            </Animated.View>
          </View>
          <Animated.Text style={[styles.appName, {opacity: logoOpacity}]}>
            RAGEED
          </Animated.Text>
          <Animated.Text
            style={[styles.tagline, {opacity: taglineOpacity}]}>
            {taglineText}
          </Animated.Text>
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>MOHAJEER - DEV</Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  logoContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  pulseCircle: {
    position: 'absolute',
    backgroundColor: colors.overlayWhiteLight,
  },
  logoBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
    overflow: 'hidden',
  },
  logoImage: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  appName: {
    fontSize: 32,
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 1.5,
  },
  tagline: {
    marginTop: 16,
    fontSize: 18,
    color: colors.white,
    textAlign: 'center',
    letterSpacing: 0.5,
    opacity: 0.95,
  },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    letterSpacing: 2,
      color: colors.overlayWhiteText,
    fontWeight: '500',
  },
});

export default SplashScreen;


