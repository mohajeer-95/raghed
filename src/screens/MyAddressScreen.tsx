import React, {useEffect, useMemo, useState, useCallback} from 'react';
import {Alert, View, Text, StyleSheet, TouchableOpacity, ScrollView, RefreshControl} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NavigationProp, useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useQueryClient} from '@tanstack/react-query';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {AppTheme} from '../theme/themes';
import colors from '../theme/colors';
import {MainStackParamList} from '../types';
import {addressService} from '../services/address';
import Toast from 'react-native-toast-message';
import {AddressListSkeleton} from '../components/ecommerce/SkeletonLoader';
import {useTranslation} from 'react-i18next';

type AddressItem = {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  default_address?: number;
};

type RouteProps = RouteProp<MainStackParamList, 'MyAddress'>;

const MyAddressScreen: React.FC = () => {
  const {t} = useTranslation();
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<RouteProps>();
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const queryClient = useQueryClient();

  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Handle updates coming back from Add/Edit screen
  React.useEffect(() => {
    const updated = (route.params as any)?.updatedAddress as AddressItem | undefined;
    const mode = (route.params as any)?.mode as 'add' | 'edit' | undefined;
    if (updated) {
      // Normalize in case navigation payload differs from local state shape
      // Ensure all string fields are actually strings (not objects)
      const safeString = (val: any): string => {
        if (typeof val === 'string') return val;
        if (typeof val === 'number') return String(val);
        if (val && typeof val === 'object') return ''; // Don't try to render objects
        return val || '';
      };
      
      const normalized: AddressItem = {
        id: String((updated as any).id ?? (updated as any).address_id ?? Date.now()),
        name: safeString(
          (updated as any).name ||
            (updated as any).label ||
            t('myAddressScreen.fallbackAddressName'),
        ),
        phone: safeString((updated as any).phone || ''),
        address: safeString((updated as any).address || (updated as any).details || ''),
        city: safeString((updated as any).city || ''),
        country: safeString((updated as any).country || ''),
        latitude: (updated as any).latitude ?? null,
        longitude: (updated as any).longitude ?? null,
        default_address: Number((updated as any).default_address ?? 0),
      };

      setAddresses(prev => {
        let next = prev;
        if (mode === 'edit') {
          next = prev.map(a => (a.id === normalized.id ? normalized : a));
        } else {
          next = [...prev, normalized];
        }
        // Ensure default uniqueness
        if (normalized.default_address) {
          next = next.map(a =>
            a.id === normalized.id ? {...a, default_address: 1} : {...a, default_address: 0},
          );
        }
        return next;
      });
      // Invalidate all address queries to refresh everywhere
      queryClient.invalidateQueries({queryKey: ['addresses']});
      // clear params
      navigation.setParams({updatedAddress: undefined, mode: undefined});
    }
  }, [route.params, navigation, queryClient]);

  const loadAddresses = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    try {
      const data = await addressService.list();
      const safeString = (val: any): string => {
        if (typeof val === 'string') return val;
        if (typeof val === 'number') return String(val);
        if (val && typeof val === 'object') return ''; // Don't try to render objects
        return val || '';
      };
      
      const normalized = data.map((a: any) => ({
        id: String(a.id ?? a.address_id ?? ''),
        name: safeString(a.name || a.label || t('myAddressScreen.fallbackAddressName')),
        phone: safeString(a.phone || ''),
        address: safeString(a.address || a.details || ''),
        city: safeString(a.city || ''),
        country: safeString(a.country || ''),
        latitude: a.latitude ?? null,
        longitude: a.longitude ?? null,
        default_address: Number(a.default_address ?? 0),
      }));
      setAddresses(normalized);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: t('myAddressScreen.toast.loadFailed'),
        text2: error?.message || t('common.toast.pleaseTryAgain'),
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleRefresh = useCallback(() => {
    loadAddresses(true);
  }, [loadAddresses]);

  const handleBack = () => navigation.goBack();

  const handleAddAddress = () => {
    navigation.navigate('SelectLocation', {mode: 'add'});
  };

  const handleEdit = (address: AddressItem) => {
    navigation.navigate('AddEditAddress', {mode: 'edit', address});
  };

  const handleDelete = (address: AddressItem) => {
    Alert.alert(
      t('myAddressScreen.deleteDialog.title'),
      t('myAddressScreen.deleteDialog.message'),
      [
        {text: t('common.cancel'), style: 'cancel'},
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await addressService.delete(address.id);
              setAddresses(prev => prev.filter(a => a.id !== address.id));
              // Invalidate all address queries to refresh everywhere
              queryClient.invalidateQueries({queryKey: ['addresses']});
              Toast.show({type: 'success', text1: t('myAddressScreen.toast.deleted')});
            } catch (error: any) {
              Toast.show({
                type: 'error',
                text1: t('myAddressScreen.toast.deleteFailed'),
                text2: error?.message || t('common.toast.pleaseTryAgain'),
              });
            }
          },
        },
      ],
      {cancelable: true},
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Icon name="location-on" size={64} color={palette.textSecondary} />
      <Text style={styles.emptyTitle}>{t('myAddressScreen.emptyTitle')}</Text>
      <Text style={styles.emptyText}>
        {t('myAddressScreen.emptySubtitle')}
      </Text>
      <TouchableOpacity
        style={styles.addButtonLarge}
        onPress={handleAddAddress}
        activeOpacity={0.7}>
        <Icon name="add" size={20} color={colors.white} style={styles.addButtonIcon} />
        <Text style={styles.addButtonText}>{t('myAddressScreen.addAddress')}</Text>
      </TouchableOpacity>
    </View>
  );

  const renderList = () => (
    <View style={styles.listContainer}>
      {addresses.map(addr => (
        <View
          key={addr.id}
          style={[
            styles.card,
            {
              borderColor: addr.default_address ? palette.success : palette.border,
              borderWidth: addr.default_address ? 2 : 1,
              backgroundColor: palette.surface,
              shadowColor: palette.shadow,
            },
          ]}>
          <View style={[styles.cardHeader, isRTL && styles.rowReverse]}>
            <Text
              style={[
                styles.cardTitle,
                {color: palette.text, textAlign: isRTL ? 'right' : 'left'},
              ]}
              numberOfLines={1}
              ellipsizeMode="tail">
              {typeof addr.name === 'string'
                ? addr.name
                : String(addr.name || t('myAddressScreen.fallbackAddressName'))}
            </Text>
            {addr.default_address ? (
              <View
                style={[
                  styles.defaultPill,
                  {backgroundColor: `${palette.success}14`, borderColor: `${palette.success}35`},
                ]}>
                <Icon name="check-circle" size={16} color={palette.success} />
                <Text style={[styles.defaultPillText, {color: palette.success}]}>
                  {t('myAddressScreen.defaultBadge')}
                </Text>
              </View>
            ) : (
              <View style={styles.defaultPillSpacer} />
            )}
          </View>

          <Text
            style={[
              styles.cardBodyPrimary,
              {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
            ]}>
            {typeof addr.address === 'string' ? addr.address : String(addr.address || '')}
          </Text>
          <Text
            style={[
              styles.cardBodyPrimary,
              {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
            ]}>
            {typeof addr.city === 'string' ? addr.city : String(addr.city || '')}
            {addr.city && addr.country ? ', ' : ''}
            {typeof addr.country === 'string' ? addr.country : String(addr.country || '')}
          </Text>
          {addr.phone ? (
            <Text
              style={[
                styles.cardBodyPrimary,
                {color: palette.textSecondary, textAlign: isRTL ? 'right' : 'left'},
              ]}>
              {typeof addr.phone === 'string' ? addr.phone : String(addr.phone || '')}
            </Text>
          ) : null}
         

          <View style={[styles.actionsRow, isRTL && styles.rowReverse]}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleEdit(addr)}
              style={[
                styles.actionButton,
                {
                  borderColor: palette.border,
                  backgroundColor: palette.surface,
                },
              ]}>
              <Icon
                name="edit"
                size={16}
                color={palette.text}
                style={[styles.actionIcon, isRTL && styles.actionIconRTL]}
              />
              <Text style={[styles.actionText, {color: palette.text}]}>
                {t('common.edit')}
              </Text>
            </TouchableOpacity>
            <View style={styles.actionGap} />

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleDelete(addr)}
              style={[
                styles.actionButton,
                {
                  borderColor: palette.border,
                  backgroundColor: palette.surface,
                },
              ]}>
              <Icon
                name="delete-outline"
                size={16}
                color={colors.error}
                style={[styles.actionIcon, isRTL && styles.actionIconRTL]}
              />
              <Text style={[styles.actionText, {color: colors.error}]}>
                {t('common.delete')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={palette.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('myAddressScreen.title')}</Text>
        <TouchableOpacity onPress={handleAddAddress} style={styles.addButton}>
          <Icon name="add" size={24} color={palette.primary} />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[palette.primary]}
            tintColor={palette.primary}
          />
        }>
        {loading && addresses.length === 0 ? (
          <AddressListSkeleton count={3} />
        ) : addresses.length === 0 ? (
          renderEmpty()
        ) : (
          renderList()
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      flex: 1,
      // Make top safe-area (above header) match the header background.
      backgroundColor: palette.surface,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
      backgroundColor: palette.surface,
    },
    backButton: {
      padding: 4,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
      flex: 1,
      textAlign: 'center',
      marginHorizontal: 16,
    },
    addButton: {
      padding: 4,
      width: 32,
      alignItems: 'flex-end',
    },
    scrollView: {
      flex: 1,
      backgroundColor: palette.background,
    },
    scrollContent: {
      flexGrow: 1,
      padding: 20,
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 60,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: palette.text,
      marginTop: 24,
      marginBottom: 8,
    },
    emptyText: {
      fontSize: 14,
      color: palette.textSecondary,
      textAlign: 'center',
      marginBottom: 32,
      paddingHorizontal: 40,
    },
    addButtonLarge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: palette.primary,
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 12,
    },
    addButtonIcon: {
      marginRight: 8,
    },
    addButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.white,
    },
    listContainer: {
    },
    card: {
      // Match reference: compact card
      borderRadius: 16,
      paddingHorizontal: 18,
      paddingTop: 16,
      paddingBottom: 14,
      shadowOffset: {width: 0, height: 10},
      shadowOpacity: theme.name === 'dark' ? 0.22 : 0.08,
      shadowRadius: 18,
      elevation: 4,
      marginBottom: 16,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    cardTitle: {
      fontSize: 20,
      fontWeight: '800',
      flex: 1,
    },
    cardBodyPrimary: {
      fontSize: 16,
      fontWeight: '500',
      lineHeight: 22,
      marginBottom: 6,
    },
    rowReverse: {
      flexDirection: 'row-reverse',
    },
    defaultPill: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      borderWidth: 1,
    },
    defaultPillSpacer: {
      width: 92,
    },
    defaultPillText: {
      fontSize: 16,
      fontWeight: '700',
      marginLeft: 6,
    },
    actionsRow: {
      flexDirection: 'row',
      // Match reference: buttons grouped and aligned to the far right (LTR)
      // In RTL, rowReverse will flip it to the far left.
      justifyContent: 'flex-end',
      alignItems: 'center',
      marginTop: 16,
    },
    actionGap: {
      width: 12,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 14,
      height: 40,
      borderRadius: 12,
      borderWidth: 1,
      minWidth: 122,
    },
    actionIcon: {
      marginRight: 8,
    },
    actionIconRTL: {
      marginRight: 0,
      marginLeft: 8,
    },
    actionText: {
      fontSize: 15,
      fontWeight: '700',
    },
  });
};

export default MyAddressScreen;


