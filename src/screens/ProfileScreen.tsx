import React, {useMemo, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, CommonActions, DrawerActions} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import {useTranslation} from 'react-i18next';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {AppTheme} from '../theme/themes';
import colors from '../theme/colors';
import {MainStackParamList} from '../types';
import {useCurrentUser} from '../hooks/useCurrentUser';
import {useAuth} from '../context/AuthContext';
import {resolveAssetUrl} from '../utils/media';

// ProfileScreen is in BottomTabNavigator, need to navigate to drawer screens
type ProfileScreenNavigationProp = NativeStackNavigationProp<
  MainStackParamList,
  'Home'
> & {
  getParent: () => any;
};

interface ProfileMenuItem {
  id: string;
  labelKey: string;
  icon: string;
  onPress: () => void;
}

const ProfileScreen: React.FC = () => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const navigation = useNavigation<ProfileScreenNavigationProp>();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);
  const {data: currentUser} = useCurrentUser();
  const {logout} = useAuth();

  const openDrawer = useCallback(() => {
    navigation.dispatch(DrawerActions.openDrawer());
  }, [navigation]);

  const handleAvatarPress = useCallback(() => {
    Toast.show({
      type: 'info',
      text1: t('common.loading'),
      text2: t('aboutMe.avatarUpdated', 'Avatar update coming soon'),
    });
  }, [t]);

  const handleAboutMe = () => {
    try {
      // @ts-ignore - navigate to drawer screen from tab navigator
      navigation.navigate('AboutMe');
    } catch (error) {
      navigation.dispatch(CommonActions.navigate({name: 'AboutMe'}));
    }
  };

  const handleMyOrders = () => {
    try {
      // @ts-ignore - navigate to drawer screen from tab navigator
      navigation.navigate('MyOrders');
    } catch (error) {
      navigation.dispatch(CommonActions.navigate({name: 'MyOrders'}));
    }
  };

  const handleMyAddresses = () => {
    try {
      // @ts-ignore - navigate to drawer screen from tab navigator
      navigation.navigate('MyAddress');
    } catch (error) {
      navigation.dispatch(CommonActions.navigate({name: 'MyAddress'}));
    }
  };

  const handleCreditCards = () => {
    try {
      // @ts-ignore - navigate to drawer screen from tab navigator
      navigation.navigate('CreditCards');
    } catch (error) {
      navigation.dispatch(CommonActions.navigate({name: 'CreditCards'}));
    }
  };

  const handleTransactions = () => {
    try {
      // @ts-ignore - navigate to drawer screen from tab navigator
      navigation.navigate('Transactions');
    } catch (error) {
      navigation.dispatch(CommonActions.navigate({name: 'Transactions'}));
    }
  };

  const handleNotifications = () => {
    try {
      // @ts-ignore - navigate to drawer screen from tab navigator
      navigation.navigate('Notifications');
    } catch (error) {
      navigation.dispatch(CommonActions.navigate({name: 'Notifications'}));
    }
  };

  const handleCategories = () => {
    try {
      // @ts-ignore - navigate to drawer screen from tab navigator
      navigation.navigate('CategoriesList');
    } catch (error) {
      navigation.dispatch(CommonActions.navigate({name: 'CategoriesList'}));
    }
  };

  const handleSignOut = async () => {
    Alert.alert(
      t('aboutMe.logout'),
      t('profile.signOutConfirm'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('aboutMe.logout'),
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              const rootNavigator = navigation.getParent()?.getParent()?.getParent();
              if (rootNavigator) {
                // @ts-ignore - reset root navigator to Auth
                rootNavigator.reset({
                  index: 0,
                  routes: [{name: 'Auth' as never}],
                });
              }
              Toast.show({
                type: 'success',
                text1: t('profile.signOutSuccess.title'),
                text2: t('profile.signOutSuccess.message'),
              });
            } catch (error) {
              console.error('Logout error:', error);
              Toast.show({
                type: 'error',
                text1: t('profile.signOutFailed.title'),
                text2: t('profile.signOutFailed.message'),
              });
            }
          },
        },
      ],
    );
  };

  const menuItems: ProfileMenuItem[] = [
    {
      id: 'about-me',
      labelKey: 'profile.aboutMe',
      icon: 'person-outline',
      onPress: handleAboutMe,
    },
    {
      id: 'my-orders',
      labelKey: 'profile.myOrders',
      icon: 'shopping-bag',
      onPress: handleMyOrders,
    },
    {
      id: 'my-addresses',
      labelKey: 'profile.myAddresses',
      icon: 'location-on',
      onPress: handleMyAddresses,
    },
    {
      id: 'credit-cards',
      labelKey: 'profile.paymentMethods',
      icon: 'credit-card',
      onPress: handleCreditCards,
    },
    {
      id: 'transactions',
      labelKey: 'profile.transactions',
      icon: 'payments',
      onPress: handleTransactions,
    },
    {
      id: 'notifications',
      labelKey: 'profile.notifications',
      icon: 'notifications-none',
      onPress: handleNotifications,
    },
    {
      id: 'categories',
      labelKey: 'profile.categories',
      icon: 'grid-view',
      onPress: handleCategories,
    },
    {
      id: 'sign-out',
      labelKey: 'profile.signOut',
      icon: 'power-settings-new',
      onPress: handleSignOut,
    },
  ];

  const avatarUri = resolveAssetUrl(currentUser?.avatarUrl);
  const userName = currentUser?.name || 'User';
  const userEmail = currentUser?.email || '';

  const getTileTint = (id: string) => {
    switch (id) {
      case 'my-orders':
        return palette.success;
      case 'my-addresses':
        return palette.info;
      case 'credit-cards':
        return palette.secondary;
      case 'transactions':
        return palette.warning;
      case 'notifications':
        return palette.primary;
      case 'categories':
        return palette.primary;
      case 'sign-out':
        return palette.error;
      default:
        return palette.primary;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Hero Header */}
        <LinearGradient
          colors={[palette.primary, palette.secondary]}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}
          style={styles.hero}>
          <View style={[styles.heroTopRow, isRTL && styles.heroTopRowRTL]}>
            <TouchableOpacity
              onPress={openDrawer}
              style={styles.heroIconButton}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Icon name="menu" size={24} color={colors.white} />
            </TouchableOpacity>

            <Text style={styles.heroTitle} numberOfLines={1}>
              {t('profile.title')}
            </Text>

            <TouchableOpacity
              onPress={handleAboutMe}
              style={styles.heroIconButton}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Feather name="edit-3" size={22} color={colors.white} />
            </TouchableOpacity>
          </View>

          <View style={styles.heroContent}>
            <TouchableOpacity
              onPress={handleAvatarPress}
              activeOpacity={0.85}
              style={styles.avatarContainer}>
              {avatarUri ? (
                <Image source={{uri: avatarUri}} style={styles.avatar} resizeMode="cover" />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Feather name="user" size={42} color="rgba(255,255,255,0.85)" />
                </View>
              )}
              <View style={[styles.cameraBadge, isRTL && styles.cameraBadgeRTL]}>
                <Feather name="camera" size={14} color={colors.white} />
              </View>
            </TouchableOpacity>

            <Text style={styles.userName} numberOfLines={1}>
              {userName}
            </Text>
            {!!userEmail && (
              <Text style={styles.userEmail} numberOfLines={1}>
                {userEmail}
              </Text>
            )}
          </View>
        </LinearGradient>

        {/* Grid */}
        <View style={styles.grid}>
          {menuItems.map((item, idx) => {
            const tint = getTileTint(item.id);
            const isLastInRow = (idx + 1) % 3 === 0;
            return (
            <TouchableOpacity
              key={item.id}
              style={styles.gridItem}
              onPress={item.onPress}
              activeOpacity={0.85}>
              <View style={styles.tile}>
                <View style={[styles.tileIconCircle, {backgroundColor: `${tint}18`}]}>
                  <Icon name={item.icon} size={26} color={tint} />
                </View>
                <Text style={styles.tileLabel} numberOfLines={1}>
                  {t(item.labelKey)}
                </Text>
              </View>
            </TouchableOpacity>
          );
          })}
          {/* Spacer to center last row like the reference */}
          <View style={[styles.gridItem, styles.gridItemSpacer]} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 24,
    },
    hero: {
      paddingTop: 12,
      paddingBottom: 22,
      borderBottomLeftRadius: 22,
      borderBottomRightRadius: 22,
      overflow: 'hidden',
    },
    heroTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      marginBottom: 10,
    },
    heroTopRowRTL: {
      flexDirection: 'row-reverse',
    },
    heroTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.white,
    },
    heroIconButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: 'rgba(255,255,255,0.16)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    heroContent: {
      alignItems: 'center',
      paddingTop: 6,
    },
    avatarContainer: {
      position: 'relative',
      marginTop: 8,
      marginBottom: 12,
    },
    avatar: {
      width: 104,
      height: 104,
      borderRadius: 52,
      borderWidth: 4,
      borderColor: 'rgba(255,255,255,0.85)',
    },
    avatarPlaceholder: {
      width: 104,
      height: 104,
      borderRadius: 52,
      backgroundColor: 'rgba(255,255,255,0.18)',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 4,
      borderColor: 'rgba(255,255,255,0.85)',
    },
    cameraBadge: {
      position: 'absolute',
      bottom: 4,
      right: 4,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: 'rgba(0,0,0,0.22)',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 3,
      borderColor: 'rgba(255,255,255,0.85)',
    },
    cameraBadgeRTL: {
      right: undefined,
      left: 4,
    },
    userName: {
      fontSize: 22,
      fontWeight: '800',
      color: colors.white,
      marginBottom: 4,
    },
    userEmail: {
      fontSize: 15,
      color: 'rgba(255,255,255,0.88)',
      fontWeight: '400',
    },
    grid: {
      paddingHorizontal: 16,
      paddingTop: 16,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    gridItem: {
      width: '31%',
      minWidth: 98,
      marginBottom: 14,
    },
    gridItemSpacer: {
      opacity: 0,
    },
    tile: {
      backgroundColor: palette.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: theme.name === 'dark' ? palette.border : 'rgba(0,0,0,0.06)',
      paddingVertical: 14,
      paddingHorizontal: 10,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 6},
      shadowOpacity: theme.name === 'dark' ? 0.22 : 0.06,
      shadowRadius: 14,
      elevation: 2,
      minHeight: 104,
    },
    tileIconCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    tileLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: palette.text,
      textAlign: 'center',
    },
  });
};

export default ProfileScreen;
