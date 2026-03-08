import React, {useMemo} from 'react';
import {
  DrawerContentComponentProps,
  DrawerContentScrollView,
} from '@react-navigation/drawer';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useCurrentUser} from '../hooks/useCurrentUser';
import {resolveAssetUrl} from '../utils/media';
import {useAuth} from '../context/AuthContext';
import {MainStackParamList} from '../types';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {AppTheme} from '../theme/themes';
import colors from '../theme/colors';

const appPackage = require('../../package.json');

type DrawerItemConfig = {
  labelKey: string;
  icon: string;
  route: keyof MainStackParamList;
  section: 'Main' | 'Settings';
};

const DRAWER_ITEMS: DrawerItemConfig[] = [
  {labelKey: 'drawer.items.home', icon: 'dashboard', route: 'Home', section: 'Main'},
  {
    labelKey: 'drawer.items.notifications',
    icon: 'notifications',
    route: 'Notifications',
    section: 'Settings',
  },
  {labelKey: 'drawer.items.profile', icon: 'person', route: 'Profile', section: 'Settings'},
  {labelKey: 'drawer.items.aboutMe', icon: 'info', route: 'AboutMe', section: 'Settings'},
  {
    labelKey: 'drawer.items.myAddresses',
    icon: 'location-on',
    route: 'MyAddress',
    section: 'Settings',
  },
];

const SECTION_ORDER: Array<DrawerItemConfig['section']> = ['Main', 'Settings'];

const CustomDrawerContent: React.FC<DrawerContentComponentProps> = props => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {state, navigation} = props;
  const {logout} = useAuth();
  const {data: user} = useCurrentUser();
  const {theme} = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme, insets, isRTL), [theme, insets, isRTL]);

  const activeRouteName = state.routeNames[state.index] as keyof MainStackParamList;
  const avatarUri = resolveAssetUrl(user?.avatarUrl);

  const groupedItems = useMemo(() => {
    return SECTION_ORDER.map(section => ({
      section,
      items: DRAWER_ITEMS.filter(item => item.section === section),
    })).filter(group => group.items.length > 0);
  }, []);

  const handleNavigate = (route: keyof MainStackParamList) => () => {
    navigation.navigate(route as never);
    navigation.closeDrawer();
  };

  const handleLogout = async () => {
    await logout();
    navigation.closeDrawer();
    navigation.reset({
      index: 0,
      routes: [{name: 'Auth' as never}],
    });
  };

  return (
    <View style={styles.container}>
      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={[colors.gradientBlue, colors.gradientBlueLight, colors.gradientOrange]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={[
            styles.headerGradient,
            {
              paddingTop: Platform.OS === 'ios' ? 24 + insets.top : 24,
            },
          ]}>
          <View style={[styles.headerContent, isRTL && styles.headerContentRTL]}>
            <View style={styles.avatarWrapper}>
              {avatarUri ? (
                <Image
                  source={{uri: avatarUri}}
                  style={styles.avatar}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarInitials}>
                    {user?.name?.charAt(0).toUpperCase() ?? 'M'}
                  </Text>
                </View>
              )}
            </View>
            <View style={[styles.headerTextContainer, isRTL && styles.headerTextContainerRTL]}>
              <Text style={styles.userName} textAlign={isRTL ? 'right' : 'left'}>
                {user?.name ?? t('drawer.crewMember')}
              </Text>
              <Text style={styles.userEmail} numberOfLines={1} textAlign={isRTL ? 'right' : 'left'}>
                {user?.email ?? 'team@motivecrew.app'}
              </Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.menuSection}>
          {groupedItems.map(group => (
            <View key={group.section} style={styles.sectionGroup}>
              <Text style={[styles.sectionLabel, isRTL && styles.sectionLabelRTL]}>
                {t(`drawer.sections.${group.section.toLowerCase()}`)}
              </Text>
              {group.items.map(item => {
                const isActive = activeRouteName === item.route;
                return (
                  <TouchableOpacity
                    key={item.route}
                    style={[
                      styles.menuItem,
                      isActive && styles.menuItemActive,
                      isRTL && styles.menuItemRTL,
                    ]}
                    onPress={handleNavigate(item.route)}
                    activeOpacity={0.85}>
                    <Icon
                      name={item.icon}
                      size={22}
                      color={isActive ? theme.colors.primary : theme.colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.menuLabel,
                        isActive && styles.menuLabelActive,
                        isRTL && styles.menuLabelRTL,
                      ]}
                      textAlign={isRTL ? 'right' : 'left'}>
                      {t(item.labelKey)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <View style={[styles.footerTop, isRTL && styles.footerTopRTL]}>
          <Image
            style={[styles.footerLogo, isRTL && styles.footerLogoRTL]}
            resizeMode="contain"
            source={require('../Images/appIcons/logo2.png')}
          />
          <View>
            <Text style={styles.footerAppName}>{t('drawer.appName')}</Text>
            <Text style={styles.footerVersion}>
              v{appPackage.version ?? '1.0.0'}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.logoutButton, isRTL && styles.logoutButtonRTL]}
          onPress={handleLogout}
          activeOpacity={0.85}>
          <Icon name="logout" size={20} color={theme.colors.error} />
          <Text style={[styles.logoutText, isRTL && styles.logoutTextRTL]}>
            {t('drawer.logout')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const createStyles = (theme: AppTheme, insets: {top: number}, isRTL: boolean) => {
  const palette = theme.colors;
  const baseItemBackground = theme.name === 'dark' ? palette.surface : palette.card;
  const activeBackground =
    theme.name === 'dark' ? `${palette.primary}33` : `${palette.primary}12`;
  const baseShadowOpacity = theme.name === 'dark' ? 0.15 : 0.05;
  const activeShadowOpacity = theme.name === 'dark' ? 0.35 : 0.15;
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    scrollContent: {
      paddingBottom: 24,
    },
    headerGradient: {
      paddingHorizontal: 20,
      paddingBottom: Platform.OS === 'ios' ? 28 : 24,
      minHeight: Platform.OS === 'ios' ? 140 : 120,
      borderBottomLeftRadius: isRTL ? 0 : 24,
      borderBottomRightRadius: isRTL ? 24 : 0,
    },
    headerContent: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    headerContentRTL: {
      flexDirection: 'row-reverse',
    },
    avatarWrapper: {
      width: 68,
      height: 68,
      borderRadius: 34,
      borderWidth: 2,
      borderColor: colors.overlayWhiteBorder,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: colors.overlayWhiteSubtle,
    },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 32,
    },
    avatarPlaceholder: {
      width: 64,
      height: 64,
      borderRadius: 32,
      backgroundColor: colors.overlayWhiteLight,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarInitials: {
      fontSize: 26,
      color: palette.surface,
      fontWeight: '700',
    },
    headerTextContainer: {
      marginLeft: 16,
      flex: 1,
    },
    headerTextContainerRTL: {
      marginLeft: 0,
      marginRight: 16,
    },
    userName: {
      color: palette.surface,
      fontSize: 20,
      fontWeight: '700',
      allowFontScaling: false,
      marginTop: 8,
    },
    userEmail: {
      color: colors.overlayWhiteText,
      fontSize: 14,
      marginTop: 6,
      allowFontScaling: false,
    },
    menuSection: {
      paddingHorizontal: 20,
      paddingTop: 24,
    },
    sectionGroup: {
      marginBottom: 24,
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: palette.textSecondary,
      marginBottom: 12,
      letterSpacing: 1,
    },
    sectionLabelRTL: {
      textAlign: 'right',
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 16,
      marginBottom: 8,
      backgroundColor: baseItemBackground,
      borderWidth: 1,
      borderColor: palette.border,
      shadowColor: colors.shadow,
      shadowOpacity: baseShadowOpacity,
      shadowRadius: 6,
      shadowOffset: {width: 0, height: 0},
      elevation: 1,
    },
    menuItemRTL: {
      flexDirection: 'row-reverse',
    },
    menuItemActive: {
      borderColor: palette.primary,
      shadowOpacity: activeShadowOpacity,
    },
    menuLabel: {
      marginLeft: 16,
      fontSize: 15,
      color: palette.text,
      fontWeight: '500',
    },
    menuLabelRTL: {
      marginLeft: 0,
      marginRight: 16,
    },
    menuLabelActive: {
      color: palette.primary,
      fontWeight: '700',
    },
    footer: {
      paddingHorizontal: 20,
      paddingBottom: Platform.select({ios: 32, android: 24}),
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      backgroundColor: palette.background,
    },
    footerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    footerTopRTL: {
      flexDirection: 'row-reverse',
    },
    footerLogo: {
      width: 36,
      height: 36,
      marginRight: 10,
    },
    footerLogoRTL: {
      marginRight: 0,
      marginLeft: 10,
    },
    footerAppName: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.text,
    },
    footerVersion: {
      fontSize: 12,
      color: palette.textSecondary,
      marginTop: 2,
    },
    logoutButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: `${palette.error}15`,
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderRadius: 14,
    },
    logoutButtonRTL: {
      flexDirection: 'row-reverse',
    },
    logoutText: {
      marginLeft: 10,
      color: palette.error,
      fontWeight: '600',
      fontSize: 14,
    },
    logoutTextRTL: {
      marginLeft: 0,
      marginRight: 10,
    },
  });
};

export default CustomDrawerContent;
