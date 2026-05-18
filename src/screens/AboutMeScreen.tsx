import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Switch,
  Alert,
  RefreshControl,
  Animated,
  Platform,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import colors from '../theme/colors';
import {useTheme} from '../context/ThemeContext';
import {AppTheme} from '../theme/themes';
import {useAuth} from '../context/AuthContext';
import Toast from 'react-native-toast-message';
import {useCurrentUser, CurrentUser} from '../hooks/useCurrentUser';
import LoadingComponent from '../components/LoadingComponent';
import {usePreferences, PreferencesResponse, DEFAULT_PREFERENCES} from '../hooks/usePreferences';
import {useMutation, useQueryClient} from '@tanstack/react-query';
import {api} from '../services/api';
import {useSafeAreaInsets, SafeAreaView} from 'react-native-safe-area-context';
import {useLanguage} from '../context/LanguageContext';
import {useTranslation} from 'react-i18next';
import {useNavigation, NavigationProp} from '@react-navigation/native';
import {MainStackParamList} from '../types';

interface PreferencesState {
  darkMode: boolean;
  language: 'en' | 'ar';
  notificationsEnabled: boolean;
  autoLogin: boolean;
  defaultMonth: 'current' | 'previous' | 'custom';
}

type UpdateProfilePayload = {
  name?: string;
  email?: string;
  phone_number?: string;
  current_password?: string;
  password?: string;
  password_confirmation?: string;
};

const normalizePreferences = (data?: PreferencesResponse): PreferencesState => {
  const normalizeMonth = (value?: string): PreferencesState['defaultMonth'] => {
    const month = value?.toLowerCase();
    if (month === 'previous' || month === 'custom') {
      return month;
    }
    return 'current';
  };

  return {
    notificationsEnabled:
      data?.notificationsEnabled ?? true,
    darkMode: data?.darkMode ?? false,
    autoLogin: data?.autoLogin ?? true,
    language: data?.language?.toLowerCase() === 'ar' ? 'ar' : 'en',
    defaultMonth: normalizeMonth(data?.defaultMonth),
  };
};

const buildPreferencesPayload = (prefs: PreferencesState) => ({
  notificationsEnabled: prefs.notificationsEnabled,
  darkMode: prefs.darkMode,
  autoLogin: prefs.autoLogin,
  language: prefs.language,
  defaultMonth: prefs.defaultMonth.toUpperCase(),
});

const AboutMeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const {logout} = useAuth();
  const queryClient = useQueryClient();
  const {t} = useTranslation();
  const {language, isRTL} = useLanguage();
  const {
    data: profile,
    isLoading: isProfileLoading,
    isRefetching: isProfileRefetching,
    refetch: refetchProfile,
  } = useCurrentUser();
  const {
    data: preferenceData,
    isLoading: isPreferencesLoading,
    isRefetching: isPreferencesRefetching,
    refetch: refetchPreferences,
  } = usePreferences();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [preferences, setPreferences] = useState<PreferencesState>(normalizePreferences());
  const {setPreference: setThemePreference, preference: themePreference, theme} = useTheme();
  const insets = useSafeAreaInsets();
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  
  // Animations
  const cardOpacity = useRef(new Animated.Value(0)).current;

  // Form state
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMessage, setAnnouncementMessage] = useState('');

  useEffect(() => {
    if (profile) {
      setUser(profile);
      setEditName(profile.name || '');
      setEditEmail(profile.email || '');
      setEditPhone(profile.phone || '');
    }
  }, [profile]);

  useEffect(() => {
    if (preferenceData) {
      const normalized = normalizePreferences(preferenceData);
      setPreferences(normalized);
      setThemePreference(normalized.darkMode ? 'dark' : 'light');
    }
  }, [preferenceData, setThemePreference]);

  // Animate on mount
  useEffect(() => {
    // Set initial values immediately to prevent invisible content
    cardOpacity.setValue(1);
    
    // Then animate for smooth effect
    Animated.timing(cardOpacity, {
      toValue: 1,
      duration: 800,
      delay: 200,
      useNativeDriver: true,
    }).start();
  }, []);

  const updateProfileMutation = useMutation({
    mutationFn: async (payload: UpdateProfilePayload) => {
      const response = await api.patch('/api/profile/update', payload);
      const root = (response?.data as any) || {};
      const userData = root.data || root.user || root;

      const updatedUser: CurrentUser = {
        id: userData.id ?? user?.id ?? 0,
        name: userData.name ?? editName ?? '',
        email: userData.email ?? editEmail ?? '',
        phone: userData.phone_number ?? userData.phone ?? editPhone ?? '',
        avatarUrl: userData.avatarUrl ?? userData.avatar_url ?? user?.avatarUrl,
      };

      return {user: updatedUser, raw: root};
    },
    onSuccess: (result, variables) => {
      const {user: updatedUser, raw} = result;

      setUser(updatedUser);
      queryClient.setQueryData(['current-user'], updatedUser);

      const isPasswordChange =
        !!variables.current_password || !!variables.password || !!variables.password_confirmation;

      if (isPasswordChange) {
        Toast.show({
          type: 'success',
          text1: t('aboutMe.passwordChanged'),
        });
        setShowPasswordModal(false);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        Toast.show({
          type: 'success',
          text1: t('aboutMe.profileUpdated'),
          text2: raw?.message || t('aboutMe.preferencesSaved'),
        });
        setShowEditModal(false);
      }
    },
    onError: (error: any, variables) => {
      const isPasswordChange =
        !!variables.current_password || !!variables.password || !!variables.password_confirmation;

      Toast.show({
        type: 'error',
        text1: isPasswordChange ? t('aboutMe.passwordChangeFailed') : t('aboutMe.profileUpdateFailed'),
        text2: error?.response?.data?.message || error?.message || t('common.error'),
      });
    },
  });

  const uploadAvatarMutation = useMutation({
    mutationFn: async (asset: Asset) => {
      if (!asset.uri) {
        throw new Error('Image URI is missing');
      }

      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        name: asset.fileName || 'avatar.jpg',
      } as any);

      const response = await api.post('/api/v1/settings/profile/avatar', formData, {
        headers: {'Content-Type': 'multipart/form-data'},
      });

      if (response?.data?.error) {
        throw new Error(response?.data?.message || 'Failed to upload avatar');
      }

      return response.data.data?.avatarUrl as string;
    },
    onSuccess: avatarUrl => {
      if (avatarUrl) {
        setUser(prev =>
          prev
            ? {
                ...prev,
                avatarUrl,
              }
            : prev,
        );
        queryClient.invalidateQueries({queryKey: ['current-user']});
      }
      Toast.show({
        type: 'success',
        text1: t('aboutMe.avatarUpdated'),
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.uploadFailed'),
        text2: error?.response?.data?.message || error?.message || t('common.error'),
      });
    },
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (nextPrefs: PreferencesState) => {
      // Mock response - remove this when API is ready
      await new Promise(resolve => setTimeout(resolve, 500));
      
      return {
        notificationsEnabled: nextPrefs.notificationsEnabled,
        darkMode: nextPrefs.darkMode,
        autoLogin: nextPrefs.autoLogin,
        language: nextPrefs.language,
        defaultMonth: nextPrefs.defaultMonth.toUpperCase(),
      } as PreferencesResponse;
      
      // Original API call - commented out for now
      // const response = await api.put('/api/v1/settings/preferences', buildPreferencesPayload(nextPrefs));
      // if (response?.data?.error) {
      //   throw new Error(response?.data?.message || 'Failed to update preferences');
      // }
      // return response.data.data as PreferencesResponse;
    },
    onSuccess: data => {
      const normalized = normalizePreferences(data);
      setPreferences(normalized);
      queryClient.setQueryData(['preferences'], data);
      Toast.show({
        type: 'success',
        text1: t('aboutMe.preferencesSaved'),
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.preferencesError'),
        text2: error?.response?.data?.message || error?.message || t('common.error'),
      });
      refetchPreferences();
    },
  });

  const announcementMutation = useMutation({
    mutationFn: async (payload: {title: string; message: string}) => {
      const response = await api.post('/api/v1/notifications/announcements', payload);
      if (response?.data?.error) {
        throw new Error(response?.data?.message || 'Failed to send announcement');
      }
      return response.data;
    },
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: t('aboutMe.announcementSent'),
      });
      setShowAnnouncementModal(false);
      setAnnouncementTitle('');
      setAnnouncementMessage('');
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.announcementError'),
        text2: error?.response?.data?.message || error?.message || t('common.error'),
      });
    },
  });

  const resetMonthMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/api/v1/settings/admin/reset-month');
      if (response?.data?.error) {
        throw new Error(response?.data?.message || 'Failed to reset month');
      }
      return response.data;
    },
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: t('aboutMe.resetTriggered'),
        text2: t('aboutMe.resetProcessing'),
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.resetFailed'),
        text2: error?.response?.data?.message || error?.message || t('common.error'),
      });
    },
  });

  const exportDataMutation = useMutation({
    mutationFn: async () => {
      const response = await api.post('/api/v1/settings/admin/export-data', {
        format: 'PDF',
      });
      if (response?.data?.error) {
        throw new Error(response?.data?.message || 'Failed to export data');
      }
      return response.data;
    },
    onSuccess: () => {
      Toast.show({
        type: 'success',
        text1: t('aboutMe.exportRequested'),
        text2: t('aboutMe.exportFileReady'),
      });
    },
    onError: (error: any) => {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.exportFailed'),
        text2: error?.response?.data?.message || error?.message || t('common.error'),
      });
    },
  });

  const isInitialLoading = isProfileLoading || isPreferencesLoading;
  const isRefreshing = isProfileRefetching || isPreferencesRefetching;
  const isMutating =
    updateProfileMutation.isPending ||
    uploadAvatarMutation.isPending ||
    updatePreferencesMutation.isPending ||
    announcementMutation.isPending ||
    resetMonthMutation.isPending ||
    exportDataMutation.isPending;

  const handleRefresh = () => {
    refetchProfile();
    refetchPreferences();
  };

  const handleImagePicker = () => {
    const options = {
      mediaType: 'photo' as const,
      quality: 0.8,
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      if (response.didCancel) {
        return;
      }
      if (response.errorCode || response.errorMessage) {
        Toast.show({
          type: 'error',
          text1: t('aboutMe.imagePickerError'),
          text2: response.errorMessage || t('aboutMe.failedToPickImage'),
        });
        return;
      }
      const asset = response.assets?.[0];
      if (asset) {
        uploadAvatarMutation.mutate(asset);
      }
    });
  };

  const handleSaveProfile = () => {
    if (!editName.trim()) {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.nameRequired'),
      });
      return;
    }

    const originalName = user?.name ?? '';
    const originalEmail = user?.email ?? '';
    const originalPhone = user?.phone ?? '';

    const changedFields: UpdateProfilePayload = {};

    const nextName = editName.trim();
    const nextEmail = editEmail.trim();
    const nextPhone = editPhone.trim();

    if (nextName && nextName !== originalName) {
      changedFields.name = nextName;
    }
    if (nextEmail && nextEmail !== originalEmail) {
      changedFields.email = nextEmail;
    }
    if (nextPhone && nextPhone !== originalPhone) {
      changedFields.phone_number = nextPhone;
    }

    if (Object.keys(changedFields).length === 0) {
      Toast.show({
        type: 'info',
        text1: t('common.save'),
        text2: t('aboutMe.preferencesSaved'),
      });
      return;
    }

    updateProfileMutation.mutate(changedFields);
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.fillAllFields'),
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.passwordsDoNotMatch'),
      });
      return;
    }
    if (newPassword.length < 6) {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.weakPassword'),
        text2: t('aboutMe.passwordMinLength'),
      });
      return;
    }

    const changedFields: UpdateProfilePayload = {
      current_password: currentPassword,
      password: newPassword,
      password_confirmation: confirmPassword,
    };

    updateProfileMutation.mutate(changedFields);
  };

  const handleExportData = () => {
    Alert.alert(
      t('aboutMe.exportAllData'),
      t('aboutMe.exportDataConfirm'),
      [
        {text: t('common.cancel'), style: 'cancel'},
        {
          text: t('aboutMe.exportAllData'),
          onPress: () => exportDataMutation.mutate(),
        },
      ],
    );
  };

  const handleResetMonth = () => {
    Alert.alert(
      'Reset Current Month',
      'This will reset all collections and expenses for the current month. This action cannot be undone. Are you sure?',
      [
        {text: t('common.cancel'), style: 'cancel'},
        {
          text: t('aboutMe.resetCurrentMonth'),
          style: 'destructive',
          onPress: () => resetMonthMutation.mutate(),
        },
      ],
    );
  };

  const handleSendAnnouncement = () => {
    if (!announcementTitle.trim() || !announcementMessage.trim()) {
      Toast.show({
        type: 'error',
        text1: t('aboutMe.missingFields'),
        text2: t('aboutMe.fillTitleAndMessage'),
      });
      return;
    }
    announcementMutation.mutate({
      title: announcementTitle.trim(),
      message: announcementMessage.trim(),
    });
  };

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = async () => {
    setShowLogoutModal(false);
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleContactSupport = () => {
    Toast.show({
      type: 'info',
      text1: t('common.toast.comingSoon'),
      text2: t('common.toast.supportComingSoonMessage'),
    });
  };

  const handleFeedback = () => {
    Toast.show({
      type: 'info',
      text1: t('common.toast.comingSoon'),
    });
  };

  const handleBack = () => {
    try {
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        // Fallback: navigate to Home if accessed from drawer
        navigation.navigate('Home' as never);
      }
    } catch (error) {
      // Final fallback: try to navigate to Home
      try {
        navigation.navigate('Home' as never);
      } catch (e) {
        console.error('Navigation error:', e);
      }
    }
  };

  const handleEdit = () => {
    setEditName(user?.name || '');
    setEditEmail(user?.email || '');
    setEditPhone(user?.phone || '');
    setShowEditModal(true);
  };

  const handlePreferenceChange = (patch: Partial<PreferencesState>) => {
    const next = {...preferences, ...patch};
    setPreferences(next);
    updatePreferencesMutation.mutate(next);

    // Only force app theme when not following system appearance
    if (patch.darkMode !== undefined && themePreference !== 'system') {
      setThemePreference(patch.darkMode ? 'dark' : 'light');
    }
  };

  const renderProfileInfo = () => {
    const joinedDate =
      (user as any)?.joinedDate &&
      new Date((user as any).joinedDate).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });

    return (
      <Animated.View
        style={[
          styles.profileInfoCard,
          {
            opacity: cardOpacity,
            transform: [
              {
                translateY: cardOpacity.interpolate({
                  inputRange: [0, 1],
                  outputRange: [20, 0],
                }),
              },
            ],
          },
        ]}>
        <View style={styles.profileInfoRow}>
          <View style={styles.profileInfoIcon}>
            <Feather name="phone" size={20} color={colors.primary} />
          </View>
          <View style={styles.profileInfoContent}>
            <Text style={styles.profileInfoLabel}>{t('aboutMe.phoneNumber')}</Text>
            <Text style={styles.profileInfoValue}>
              {user?.phone || t('aboutMe.notProvided')}
            </Text>
          </View>
        </View>

        <View style={styles.profileInfoDivider} />

        <View style={styles.profileInfoRow}>
          <View style={styles.profileInfoIcon}>
            <Feather name="calendar" size={20} color={colors.primary} />
          </View>
          <View style={styles.profileInfoContent}>
            <Text style={styles.profileInfoLabel}>{t('aboutMe.joinedDate')}</Text>
            <Text style={styles.profileInfoValue}>
              {joinedDate || t('aboutMe.notAvailable')}
            </Text>
          </View>
        </View>
      </Animated.View>
    );
  };


  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LoadingComponent
        visible={isInitialLoading}
        overlay
        message="Loading profile..."
      />
      <LoadingComponent
        visible={isMutating}
        overlay
        message={t('aboutMe.savingChanges')}
      />
      {/* Header */}
      <View style={[styles.header, isRTL && styles.headerRTL]}>
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          activeOpacity={0.7}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Feather
            name={isRTL ? 'arrow-right' : 'arrow-left'}
            size={24}
            color={theme.colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('aboutMe.title')}</Text>
        <TouchableOpacity
          onPress={handleEdit}
          style={styles.editButton}
          activeOpacity={0.7}>
          <Text style={styles.editButtonText}>{t('aboutMe.editProfile')}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }>
        {/* Profile Info Card */}
        {renderProfileInfo()}

        {/* Settings Section */}
        <Animated.View
          style={[
            styles.settingsSection,
            {opacity: cardOpacity, transform: [{translateY: cardOpacity.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            })}]},
          ]}>
          <Text style={styles.settingsTitle}>{t('aboutMe.preferences')}</Text>
          
          <View style={styles.settingsCard}>
            {/* Edit Profile */}
            <TouchableOpacity
              style={styles.settingsItem}
              onPress={() => {
                setEditName(user?.name || '');
                setEditEmail(user?.email || '');
                setEditPhone(user?.phone || '');
                setShowEditModal(true);
              }}
              activeOpacity={0.7}>
              <View style={styles.settingsItemLeft}>
                <View style={[styles.settingsIcon, {backgroundColor: colors.primary + '15'}]}>
                  <Feather name="edit-3" size={20} color={colors.primary} />
                </View>
                <Text style={styles.settingsItemLabel}>{t('aboutMe.editProfile')}</Text>
              </View>
              <Feather name={isRTL ? 'chevron-left' : 'chevron-right'} size={20} color={colors.gray} />
            </TouchableOpacity>

            <View style={styles.settingsDivider} />

            {/* Change Password */}
            <TouchableOpacity
              style={styles.settingsItem}
              onPress={() => setShowPasswordModal(true)}
              activeOpacity={0.7}>
              <View style={styles.settingsItemLeft}>
                <View style={[styles.settingsIcon, {backgroundColor: colors.secondary + '15'}]}>
                  <Feather name="lock" size={20} color={colors.secondary} />
                </View>
                <Text style={styles.settingsItemLabel}>{t('aboutMe.changePassword')}</Text>
              </View>
              <Feather name={isRTL ? 'chevron-left' : 'chevron-right'} size={20} color={colors.gray} />
            </TouchableOpacity>

            <View style={styles.settingsDivider} />

            {/* Preferences */}
            <View style={styles.settingsItem}>
              <View style={styles.settingsItemLeft}>
                <View style={[styles.settingsIcon, {backgroundColor: colors.info + '15'}]}>
                  <Feather name="settings" size={20} color={colors.info} />
                </View>
                <Text style={styles.settingsItemLabel}>{t('aboutMe.preferences')}</Text>
              </View>
            </View>

            {/* Notification Settings */}
            <View style={styles.preferenceToggleItem}>
              <View style={styles.preferenceToggleLeft}>
                <Feather name="bell" size={18} color={colors.gray} />
                <Text style={styles.preferenceToggleLabel}>{t('aboutMe.pushNotifications')}</Text>
              </View>
              <Switch
                value={preferences.notificationsEnabled}
                onValueChange={value => handlePreferenceChange({notificationsEnabled: value})}
              trackColor={{
                false: theme.colors.border,
                true: `${theme.colors.primary}80`,
              }}
              thumbColor={preferences.notificationsEnabled ? theme.colors.primary : colors.white}
              />
            </View>

            <View style={styles.preferenceToggleItem}>
              <View style={styles.preferenceToggleLeft}>
                <Feather name="moon" size={18} color={colors.gray} />
                <Text style={styles.preferenceToggleLabel}>{t('aboutMe.darkMode')}</Text>
              </View>
              <Switch
                value={preferences.darkMode}
                onValueChange={value => handlePreferenceChange({darkMode: value})}
                trackColor={{
                  false: theme.colors.border,
                  true: `${theme.colors.primary}80`,
                }}
                thumbColor={preferences.darkMode ? theme.colors.primary : colors.white}
                disabled={themePreference === 'system'}
              />
            </View>

            {/* Follow device appearance */}
            <View style={styles.preferenceToggleItem}>
              <View style={styles.preferenceToggleLeft}>
                <Feather name="smartphone" size={18} color={colors.gray} />
                <Text style={styles.preferenceToggleLabel}>{t('aboutMe.followDeviceAppearance')}</Text>
              </View>
              <Switch
                value={themePreference === 'system'}
                onValueChange={value => {
                  if (value) {
                    // Enable system-driven appearance
                    setThemePreference('system');
                  } else {
                    // Fall back to explicit light/dark based on current preference
                    setThemePreference(preferences.darkMode ? 'dark' : 'light');
                  }
                }}
                trackColor={{
                  false: theme.colors.border,
                  true: `${theme.colors.primary}80`,
                }}
                thumbColor={themePreference === 'system' ? theme.colors.primary : colors.white}
              />
            </View>

            {/* Language — opens device app settings (Language option appears under Rageed) */}
            <TouchableOpacity
              style={styles.preferenceToggleItem}
              onPress={() => {
                Linking.openSettings();
                if (Platform.OS === 'ios') {
                  Toast.show({
                    type: 'info',
                    text1: t('aboutMe.language'),
                    text2: t('aboutMe.languageOpenRageedHint'),
                  });
                }
              }}
              activeOpacity={0.7}>
              <View style={styles.preferenceToggleLeft}>
                <Feather name="globe" size={18} color={colors.gray} />
                <View>
                  <Text style={styles.preferenceToggleLabel}>{t('aboutMe.language')}</Text>
                  <Text style={styles.languageSubtext}>
                    {language === 'ar' ? t('aboutMe.arabic') : t('aboutMe.english')}
                  </Text>
                </View>
              </View>
              <Feather name={isRTL ? 'chevron-left' : 'chevron-right'} size={20} color={colors.gray} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            styles.settingsSection,
            {
              opacity: cardOpacity,
              transform: [
                {
                  translateY: cardOpacity.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            },
          ]}>
          <Text style={styles.settingsTitle}>{t('aboutMe.legalSection')}</Text>
          <View style={styles.settingsCard}>
            <TouchableOpacity
              style={styles.settingsItem}
              onPress={() => navigation.navigate('PrivacyPolicyScreen')}
              activeOpacity={0.7}>
              <View style={styles.settingsItemLeft}>
                <View style={[styles.settingsIcon, {backgroundColor: colors.primary + '15'}]}>
                  <Feather name="shield" size={20} color={colors.primary} />
                </View>
                <Text style={styles.settingsItemLabel}>{t('aboutMe.openPrivacyPolicy')}</Text>
              </View>
              <Feather name={isRTL ? 'chevron-left' : 'chevron-right'} size={20} color={colors.gray} />
            </TouchableOpacity>
            <View style={styles.settingsDivider} />
            <TouchableOpacity
              style={styles.settingsItem}
              onPress={() => navigation.navigate('TermsConditionsScreen')}
              activeOpacity={0.7}>
              <View style={styles.settingsItemLeft}>
                <View style={[styles.settingsIcon, {backgroundColor: colors.primary + '15'}]}>
                  <Feather name="file-text" size={20} color={colors.primary} />
                </View>
                <Text style={styles.settingsItemLabel}>{t('aboutMe.openTermsConditions')}</Text>
              </View>
              <Feather name={isRTL ? 'chevron-left' : 'chevron-right'} size={20} color={colors.gray} />
            </TouchableOpacity>
          </View>
        </Animated.View>

        <View style={styles.bottomSpacer} />
      </ScrollView>

      {/* Logout Button */}
      <View style={styles.logoutSection}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}>
          <Feather name="log-out" size={20} color={colors.white} />
          <Text style={styles.logoutButtonText}>{t('aboutMe.logout')}</Text>
        </TouchableOpacity>
      </View>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}>
        <View style={styles.logoutModalOverlay}>
          <View style={styles.logoutModalContent}>
            <View style={styles.logoutModalIcon}>
              <Feather name="log-out" size={48} color={colors.error} />
            </View>
            <Text style={styles.logoutModalTitle}>{t('aboutMe.logout')}</Text>
            <Text style={styles.logoutModalMessage}>
              {t('aboutMe.logoutConfirm')}
            </Text>
            <View style={styles.logoutModalButtons}>
              <TouchableOpacity
                style={[styles.logoutModalButton, styles.logoutModalButtonCancel]}
                onPress={() => setShowLogoutModal(false)}
                activeOpacity={0.7}>
                <Text style={styles.logoutModalButtonCancelText}>{t('common.cancel')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.logoutModalButton, styles.logoutModalButtonConfirm]}
                onPress={confirmLogout}
                activeOpacity={0.7}>
                <Text style={styles.logoutModalButtonConfirmText}>{t('aboutMe.logout')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal
        visible={showEditModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('aboutMe.editProfile')}</Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Icon name="close" size={24} color={colors.black} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>{t('aboutMe.name')} *</Text>
              <TextInput
                style={styles.modalInput}
                value={editName}
                onChangeText={setEditName}
                placeholder={t('aboutMe.enterName')}
                textAlign={isRTL ? 'right' : 'left'}
                placeholderTextColor={theme.colors.textSecondary}
              />

              <Text style={styles.modalLabel}>{t('aboutMe.email')} *</Text>
              <TextInput
                style={styles.modalInput}
                value={editEmail}
                onChangeText={setEditEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                textAlign={isRTL ? 'right' : 'left'}
                placeholderTextColor={theme.colors.textSecondary}
              />

              <Text style={styles.modalLabel}>{t('aboutMe.phone')}</Text>
              <TextInput
                style={styles.modalInput}
                value={editPhone}
                onChangeText={setEditPhone}
                keyboardType="phone-pad"
                placeholder={t('aboutMe.enterPhoneNumber')}
                textAlign={isRTL ? 'right' : 'left'}
                placeholderTextColor={theme.colors.textSecondary}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonCancel]}
                  onPress={() => setShowEditModal(false)}>
                  <Text style={styles.modalButtonTextCancel}>{t('common.cancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonSave]}
                  onPress={handleSaveProfile}>
                  <Text style={styles.modalButtonTextSave}>{t('common.save')}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Change Password Modal */}
      <Modal
        visible={showPasswordModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPasswordModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('aboutMe.changePassword')}</Text>
              <TouchableOpacity onPress={() => setShowPasswordModal(false)}>
                <Icon name="close" size={24} color={colors.black} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>{t('aboutMe.currentPassword')} *</Text>
              <TextInput
                style={styles.modalInput}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                placeholder={t('aboutMe.enterCurrentPassword')}
                textAlign={isRTL ? 'right' : 'left'}
                placeholderTextColor={theme.colors.textSecondary}
              />

              <Text style={styles.modalLabel}>{t('aboutMe.newPassword')} *</Text>
              <TextInput
                style={styles.modalInput}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                placeholder={t('aboutMe.enterNewPassword')}
                textAlign={isRTL ? 'right' : 'left'}
                placeholderTextColor={theme.colors.textSecondary}
              />

              <Text style={styles.modalLabel}>{t('aboutMe.confirmNewPassword')} *</Text>
              <TextInput
                style={styles.modalInput}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                placeholder={t('aboutMe.confirmNewPasswordPlaceholder')}
                textAlign={isRTL ? 'right' : 'left'}
                placeholderTextColor={theme.colors.textSecondary}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonCancel]}
                  onPress={() => {
                    setShowPasswordModal(false);
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                  }}>
                  <Text style={styles.modalButtonTextCancel}>{t('common.cancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonSave]}
                  onPress={handleChangePassword}>
                  <Text style={styles.modalButtonTextSave}>{t('aboutMe.changePassword')}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Send Announcement Modal */}
      <Modal
        visible={showAnnouncementModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowAnnouncementModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t('aboutMe.sendAnnouncement')}</Text>
              <TouchableOpacity onPress={() => setShowAnnouncementModal(false)}>
                <Icon name="close" size={24} color={colors.black} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalLabel}>{t('aboutMe.announcementTitle')} *</Text>
              <TextInput
                style={styles.modalInput}
                value={announcementTitle}
                onChangeText={setAnnouncementTitle}
                placeholder={t('aboutMe.enterAnnouncementTitle')}
                textAlign={isRTL ? 'right' : 'left'}
                placeholderTextColor={theme.colors.textSecondary}
              />

              <Text style={styles.modalLabel}>{t('aboutMe.announcementMessage')} *</Text>
              <TextInput
                style={[styles.modalInput, styles.modalTextArea]}
                value={announcementMessage}
                onChangeText={setAnnouncementMessage}
                placeholder={t('aboutMe.enterAnnouncementMessage')}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                textAlign={isRTL ? 'right' : 'left'}
                placeholderTextColor={theme.colors.textSecondary}
              />

              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonCancel]}
                  onPress={() => {
                    setShowAnnouncementModal(false);
                    setAnnouncementTitle('');
                    setAnnouncementMessage('');
                  }}>
                  <Text style={styles.modalButtonTextCancel}>{t('common.cancel')}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonSave]}
                  onPress={handleSendAnnouncement}>
                  <Text style={styles.modalButtonTextSave}>{t('aboutMe.sendAnnouncement')}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const primary = theme.colors.primary;
  const secondary = theme.colors.secondary;
  const surface = theme.colors.surface;
  const text = theme.colors.text;
  const textSecondary = theme.colors.textSecondary;
  const border = theme.colors.border;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.surface,
    },
    scrollView: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    // Header - matching FavoritesScreen style
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      shadowColor: colors.shadowDark,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    headerRTL: {
      flexDirection: 'row-reverse',
    },
    backButton: {
      width: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      flex: 1,
      fontSize: 24,
      fontWeight: '700',
      color: theme.colors.text,
      letterSpacing: 0.3,
      textAlign: 'center',
    },
    editButton: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      backgroundColor: `${theme.colors.primary}10`,
    },
    editButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.primary,
    },
    // Profile Info Card
    profileInfoCard: {
      backgroundColor: surface,
      marginHorizontal: 20,
      marginTop: 20,
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  profileInfoRow: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  profileInfoIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: isRTL ? 0 : 12,
    marginLeft: isRTL ? 12 : 0,
  },
  profileInfoContent: {
    flex: 1,
  },
  profileInfoLabel: {
    fontSize: 12,
    color: textSecondary,
    marginBottom: 4,
    textAlign: isRTL ? 'right' : 'left',
  },
  profileInfoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: text,
    textAlign: isRTL ? 'right' : 'left',
  },
  profileInfoDivider: {
    height: 1,
    backgroundColor: border,
    marginVertical: 12,
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: secondary + '20',
    alignSelf: 'flex-start',
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: secondary,
  },
  // Settings Section
  settingsSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  adminSection: {
    marginHorizontal: 20,
    marginBottom: 20,
  },
  settingsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: text,
    marginBottom: 16,
    marginLeft: isRTL ? 0 : 4,
    marginRight: isRTL ? 4 : 0,
    textAlign: isRTL ? 'right' : 'left',
  },
  settingsCard: {
    backgroundColor: surface,
    borderRadius: 16,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: colors.shadow,
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  settingsItem: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingsItemLeft: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingsIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: isRTL ? 0 : 12,
    marginLeft: isRTL ? 12 : 0,
  },
  settingsItemLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: text,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: border,
    marginLeft: isRTL ? 0 : 68,
    marginRight: isRTL ? 68 : 0,
  },
  preferenceToggleItem: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    paddingLeft: isRTL ? 16 : 68,
    paddingRight: isRTL ? 68 : 16,
  },
  preferenceToggleLeft: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    flex: 1,
  },
  preferenceToggleLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: text,
    marginLeft: isRTL ? 0 : 12,
    marginRight: isRTL ? 12 : 0,
  },
  languageSubtext: {
    fontSize: 13,
    fontWeight: '400',
    color: textSecondary,
    marginTop: 2,
    marginLeft: isRTL ? 0 : 12,
    marginRight: isRTL ? 12 : 0,
    textAlign: isRTL ? 'right' : 'left',
  },
  // Language Selector (kept for reference; row now opens settings)
  languageSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.border,
    borderRadius: 8,
    padding: 2,
    gap: 2,
  },
  languageOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  languageOptionActive: {
    backgroundColor: theme.colors.primary,
  },
  languageOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: textSecondary,
  },
  languageOptionTextActive: {
    color: colors.white,
    fontWeight: '600',
  },
  // Logout Section
  logoutSection: {
    backgroundColor: surface,
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    borderTopWidth: 1,
    borderTopColor: border,
  },
  logoutButton: {
    backgroundColor: colors.error,
    padding: 16,
    borderRadius: 12,
    flexDirection: isRTL ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...Platform.select({
      ios: {
        shadowColor: colors.error,
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  logoutButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Logout Modal
  logoutModalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  logoutModalContent: {
    backgroundColor: surface,
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  logoutModalIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.error + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  logoutModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: text,
    marginBottom: 8,
  },
  logoutModalMessage: {
    fontSize: 14,
    color: textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  logoutModalButtons: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    gap: 12,
    width: '100%',
  },
  logoutModalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutModalButtonCancel: {
    backgroundColor: colors.lightGray,
  },
  logoutModalButtonConfirm: {
    backgroundColor: colors.error,
  },
  logoutModalButtonCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: text,
  },
  logoutModalButtonConfirmText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.white,
  },
  bottomSpacer: {
    height: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.black,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.black,
    marginBottom: 8,
    marginTop: 16,
    textAlign: isRTL ? 'right' : 'left',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: colors.backgroundGrayLight,
    textAlign: isRTL ? 'right' : 'left',
  },
  modalInputDisabled: {
    backgroundColor: colors.lightGray,
    color: colors.gray,
  },
  modalTextArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: isRTL ? 'row-reverse' : 'row',
    gap: 12,
    marginTop: 24,
    marginBottom: 20,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: colors.lightGray,
  },
  modalButtonSave: {
    backgroundColor: colors.primary,
  },
  modalButtonTextCancel: {
    color: colors.black,
    fontSize: 16,
    fontWeight: '600',
  },
  modalButtonTextSave: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  });
};

export default AboutMeScreen;
