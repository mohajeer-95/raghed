import React, {useMemo, useCallback, useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, FlatList, RefreshControl, ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {useQuery} from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {AppTheme} from '../theme/themes';
import colors from '../theme/colors';
import {orderService, OrderListItem, OrderHistoryEntry} from '../services/orders';
import {useCurrency} from '../hooks/useCurrency';

const getStatusColor = (status: string, palette: any): string => {
  const s = status.toLowerCase();
  if (s.includes('complete') || s.includes('delivered')) return colors.success;
  if (s.includes('cancel')) return colors.error;
  if (s.includes('shipped') || s.includes('delivery')) return colors.info;
  if (s.includes('confirm') || s.includes('processing')) return palette.primary;
  return palette.textSecondary;
};

const getStatusIcon = (status: string): string => {
  const s = status.toLowerCase();
  if (s.includes('complete') || s.includes('delivered')) return 'check-circle';
  if (s.includes('cancel')) return 'cancel';
  if (s.includes('delivery')) return 'local-shipping';
  if (s.includes('shipped')) return 'inventory';
  if (s.includes('confirm')) return 'verified';
  return 'schedule';
};

const MyOrdersScreen: React.FC = () => {
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const navigation = useNavigation();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);
  const {formatFromSar} = useCurrency();
  const [refreshing, setRefreshing] = useState(false);

  const {data: orders, isLoading, refetch} = useQuery<OrderListItem[]>({
    queryKey: ['orders'],
    queryFn: () => orderService.list(),
    staleTime: 60 * 1000,
  });

  const handleBack = () => navigation.goBack();

  const handleOrderPress = useCallback((orderId: number) => {
    // @ts-ignore
    navigation.navigate('TrackOrder', {orderId: String(orderId)});
  }, [navigation]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try { await refetch(); } catch (_) {}
    setRefreshing(false);
  }, [refetch]);

  const renderTimeline = useCallback((history: OrderHistoryEntry[]) => {
    if (!history.length) return null;
    return (
      <View style={styles.timeline}>
        {history.map((entry, idx) => {
          const isLast = idx === history.length - 1;
          const entryColor = getStatusColor(entry.status, palette);
          return (
            <View key={idx} style={[styles.timelineRow, isRTL && styles.timelineRowRTL]}>
              <View style={styles.timelineDotCol}>
                <View style={[styles.timelineDot, {backgroundColor: entry.is_completed ? entryColor : palette.border}]} />
                {!isLast && <View style={[styles.timelineLine, {backgroundColor: entry.is_completed ? entryColor + '40' : palette.border}]} />}
              </View>
              <View style={[styles.timelineContent, isRTL && styles.timelineContentRTL]}>
                <Text style={[styles.timelineStatus, {color: isLast ? entryColor : palette.text}, isRTL && styles.textRTL]}>{entry.status}</Text>
                {entry.date ? <Text style={[styles.timelineDate, isRTL && styles.textRTL]}>{entry.date}</Text> : null}
              </View>
            </View>
          );
        })}
      </View>
    );
  }, [palette, styles, isRTL]);

  const renderOrder = useCallback(({item}: {item: OrderListItem}) => {
    const history = item.order_history ?? [];
    const lastEntry = history.length > 0 ? history[history.length - 1] : null;
    const statusColor = lastEntry ? getStatusColor(lastEntry.status, palette) : palette.textSecondary;

    return (
      <TouchableOpacity style={styles.card} onPress={() => handleOrderPress(item.id)} activeOpacity={0.7}>
        <View style={[styles.cardHeader, isRTL && styles.cardHeaderRTL]}>
          <View style={[styles.cardHeaderLeft, isRTL && styles.cardHeaderLeftRTL]}>
            <View style={styles.orderIconCircle}>
              <Feather name="package" size={18} color={palette.primary} />
            </View>
            <View>
              <Text style={[styles.orderId, isRTL && styles.textRTL]}>#{item.id}</Text>
              <Text style={[styles.orderDate, isRTL && styles.textRTL]}>{item.placed_on}</Text>
            </View>
          </View>
          {lastEntry && (
            <View style={[styles.statusBadge, {backgroundColor: statusColor + '12'}]}>
              <Icon name={getStatusIcon(lastEntry.status)} size={14} color={statusColor} />
              <Text style={[styles.statusBadgeText, {color: statusColor}]}>{lastEntry.status}</Text>
            </View>
          )}
        </View>

        <View style={styles.divider} />

        <View style={[styles.infoRow, isRTL && styles.infoRowRTL]}>
          <View style={styles.infoItem}>
            <Feather name="shopping-bag" size={15} color={palette.textSecondary} />
            <Text style={styles.infoLabel}>
              {item.items_count}{' '}
              {(item.items_count ?? 0) === 1
                ? t('myOrders.itemSingular')
                : t('myOrders.itemPlural')}
            </Text>
          </View>
          <View style={styles.infoItem}>
            <Feather name="credit-card" size={15} color={palette.textSecondary} />
            <Text style={styles.infoLabel} numberOfLines={1}>
              {item.payment_method ?? t('myOrders.notAvailable')}
            </Text>
          </View>
          <Text style={styles.totalAmount}>{formatFromSar(Number(item.total ?? 0))}</Text>
        </View>

        {history.length > 0 && (
          <>
            <View style={styles.divider} />
            {renderTimeline(history)}
          </>
        )}

        <View style={[styles.cardFooter, isRTL && styles.cardFooterRTL]}>
          <Icon name={isRTL ? 'chevron-left' : 'chevron-right'} size={22} color={palette.textSecondary} />
        </View>
      </TouchableOpacity>
    );
  }, [styles, palette, isRTL, handleOrderPress, formatFromSar, renderTimeline]);

  const keyExtractor = useCallback((item: OrderListItem) => String(item.id), []);

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconCircle}>
        <Feather name="package" size={48} color={palette.textSecondary} />
      </View>
      <Text style={styles.emptyTitle}>{t('myOrders.emptyTitle')}</Text>
      <Text style={styles.emptyText}>{t('myOrders.emptySubtitle')}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={[styles.header, isRTL && styles.headerRTL]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Icon name={isRTL ? 'arrow-forward' : 'arrow-back'} size={24} color={palette.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('myOrders.title')}</Text>
        <View style={styles.headerRight} />
      </View>

      {isLoading && !orders ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={palette.primary} />
          <Text style={styles.loadingText}>{t('myOrders.loading')}</Text>
        </View>
      ) : (
        <FlatList
          data={orders ?? []}
          renderItem={renderOrder}
          keyExtractor={keyExtractor}
          contentContainerStyle={[styles.listContent, (!orders || orders.length === 0) && styles.listContentEmpty]}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmpty}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={palette.primary} colors={[palette.primary]} />}
        />
      )}
    </SafeAreaView>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {flex: 1, backgroundColor: palette.background},
    header: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: palette.border, backgroundColor: palette.surface},
    headerRTL: {flexDirection: 'row-reverse'},
    backButton: {padding: 4},
    headerTitle: {fontSize: 20, fontWeight: '800', color: palette.text, flex: 1, textAlign: 'center', marginHorizontal: 16, letterSpacing: 0.3},
    headerRight: {width: 32},
    loadingContainer: {flex: 1, justifyContent: 'center', alignItems: 'center'},
    loadingText: {marginTop: 14, fontSize: 14, color: palette.textSecondary},
    listContent: {padding: 16, gap: 14},
    listContentEmpty: {flexGrow: 1},
    card: {backgroundColor: palette.surface, borderRadius: 18, borderWidth: 1, borderColor: palette.border, padding: 16, shadowColor: colors.shadow, shadowOffset: {width: 0, height: 4}, shadowOpacity: theme.name === 'dark' ? 0.2 : 0.06, shadowRadius: 12, elevation: 3},
    cardHeader: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
    cardHeaderRTL: {flexDirection: 'row-reverse'},
    cardHeaderLeft: {flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1},
    cardHeaderLeftRTL: {flexDirection: 'row-reverse'},
    orderIconCircle: {width: 42, height: 42, borderRadius: 21, backgroundColor: palette.primary + '12', alignItems: 'center', justifyContent: 'center'},
    orderId: {fontSize: 16, fontWeight: '800', color: palette.text},
    orderDate: {fontSize: 12, color: palette.textSecondary, marginTop: 2},
    statusBadge: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, gap: 5, alignSelf: 'flex-start'},
    statusBadgeText: {fontSize: 12, fontWeight: '700'},
    divider: {height: 1, backgroundColor: palette.border, marginVertical: 12},
    infoRow: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
    infoRowRTL: {flexDirection: 'row-reverse'},
    infoItem: {flexDirection: 'row', alignItems: 'center', gap: 5},
    infoLabel: {fontSize: 13, color: palette.textSecondary, fontWeight: '500'},
    totalAmount: {fontSize: 16, fontWeight: '800', color: palette.primary},
    timeline: {gap: 0},
    timelineRow: {flexDirection: 'row', minHeight: 36},
    timelineRowRTL: {flexDirection: 'row-reverse'},
    timelineDotCol: {width: 20, alignItems: 'center'},
    timelineDot: {width: 10, height: 10, borderRadius: 5, marginTop: 4},
    timelineLine: {width: 2, flex: 1, marginVertical: 2},
    timelineContent: {flex: 1, paddingLeft: 10, paddingBottom: 8},
    timelineContentRTL: {paddingLeft: 0, paddingRight: 10},
    timelineStatus: {fontSize: 13, fontWeight: '700'},
    timelineDate: {fontSize: 11, color: palette.textSecondary, marginTop: 1},
    textRTL: {textAlign: 'right'},
    cardFooter: {alignItems: 'flex-end', marginTop: 4},
    cardFooterRTL: {alignItems: 'flex-start'},
    emptyContainer: {flex: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 60},
    emptyIconCircle: {width: 100, height: 100, borderRadius: 50, backgroundColor: palette.primary + '10', alignItems: 'center', justifyContent: 'center', marginBottom: 20},
    emptyTitle: {fontSize: 20, fontWeight: '800', color: palette.text, marginBottom: 8},
    emptyText: {fontSize: 14, color: palette.textSecondary, textAlign: 'center', paddingHorizontal: 40, lineHeight: 22},
  });
};

export default MyOrdersScreen;
