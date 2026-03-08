import React, {useMemo, useState, useCallback} from 'react';
import {ScrollView, StyleSheet, Text, TouchableOpacity, View, RefreshControl} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {useQuery, useQueryClient} from '@tanstack/react-query';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {MainStackParamList} from '../types';
import {orderService} from '../services/orders';
import LoadingComponent from '../components/LoadingComponent';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MCI from 'react-native-vector-icons/MaterialCommunityIcons';
import {useCurrency} from '../hooks/useCurrency';

type TrackRoute = RouteProp<MainStackParamList, 'TrackOrder'>;

type TimelineKey = 'placed' | 'confirmed' | 'shipped' | 'out_for_delivery' | 'delivered';

type TimelineStep = {
  key: TimelineKey;
  title: string;
  icon: string;
};

const TIMELINE_STEPS: TimelineStep[] = [
  {key: 'placed', title: 'Orders Placed', icon: 'package-variant'},
  {key: 'confirmed', title: 'Order Confirmed', icon: 'clipboard-check-outline'},
  {key: 'shipped', title: 'Order Shipped', icon: 'map-marker-path'},
  {key: 'out_for_delivery', title: 'Out of Delivery', icon: 'truck-delivery-outline'},
  {key: 'delivered', title: 'Order Delivered', icon: 'cart-check'},
];

const normalizeStatusToKey = (status?: string): TimelineKey | undefined => {
  const s = String(status ?? '').toLowerCase().trim();
  if (!s) return undefined;
  // Handle "Completeee" or "Complete" as delivered
  if (s.includes('complete')) return 'delivered';
  if (s.includes('place')) return 'placed';
  if (s.includes('confirm')) return 'confirmed';
  if (s.includes('ship')) return 'shipped';
  if (s.includes('out') && s.includes('deliver')) return 'out_for_delivery';
  if (s.includes('deliver')) return 'delivered';
  return undefined;
};

const TrackOrderScreen: React.FC = () => {
  const navigation = useNavigation();
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;
  const route = useRoute<TrackRoute>();
  const queryClient = useQueryClient();
  const {formatFromSar} = useCurrency();
  const doneLine = palette.primary;
  const todoLine = theme.name === 'dark' ? palette.border : '#D6DCE3';
  const circleDoneBg = theme.name === 'dark' ? `${palette.primary}22` : '#EAF7E6';
  const circleTodoBg = theme.name === 'dark' ? palette.surface : '#EFF2F5';

  const orderId = route.params?.orderId;
  const [refreshing, setRefreshing] = useState(false);

  const {data: order, isLoading, refetch} = useQuery({
    queryKey: ['order-details', orderId],
    enabled: !!orderId,
    queryFn: () => orderService.getById(orderId!),
  });

  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await queryClient.invalidateQueries({queryKey: ['order-details', orderId]});
      await refetch();
    } finally {
      setRefreshing(false);
    }
  }, [orderId, queryClient, refetch]);

  const timelineState = useMemo(() => {
    const history = order?.history ?? [];

    const byKey: Partial<Record<TimelineKey, {date?: string; completed?: boolean}>> = {};

    // Process history entries - use the latest entry for each status
    for (const entry of history) {
      const key = normalizeStatusToKey(entry.status);
      if (!key) continue;
      const completed =
        typeof entry.is_completed === 'boolean' ? entry.is_completed : true;
      const entryDate = entry.date || entry.time || '';
      
      // Keep the latest date if multiple entries exist for the same key
      const existing = byKey[key];
      if (!existing || !existing.date || (entryDate && entryDate > existing.date)) {
        byKey[key] = {
          date: entryDate,
          completed,
        };
      }
    }

    // "Orders Placed" is always completed (order was placed)
    if (!byKey.placed) {
      byKey.placed = {
        date: order?.placed_on || '',
        completed: true,
      };
    }

    // Get current status from order
    const activeKey = normalizeStatusToKey(order?.status);
    const activeIndex = activeKey
      ? TIMELINE_STEPS.findIndex(s => s.key === activeKey)
      : -1;

    // Determine completed steps based on history
    // A step is completed if it exists in history with completed: true
    // OR if all previous steps are completed and it's the current active step
    const completedIndices: number[] = [];
    TIMELINE_STEPS.forEach((step, idx) => {
      const entry = byKey[step.key];
      if (entry?.completed === true) {
        completedIndices.push(idx);
      } else if (idx === 0) {
        // "Placed" is always completed
        completedIndices.push(idx);
      }
    });

    // Find the highest completed step index
    const highestCompletedIndex = completedIndices.length > 0 
      ? Math.max(...completedIndices)
      : 0; // At least "placed" is always completed

    return {
      byKey,
      activeIndex,
      highestCompletedIndex,
    };
  }, [order]);

  if (isLoading || !order) {
    return (
      <SafeAreaView style={[styles.safeArea, {backgroundColor: palette.background}]}>
        <LoadingComponent message="Loading order..." overlay showIcon={false} />
      </SafeAreaView>
    );
  }

  const itemsCount = order.items?.reduce((sum, i) => sum + Number(i.quantity || 0), 0) ?? 0;
  const totalText = formatFromSar(Number(order.total ?? 0));

  const handleGoBack = () => {
    // Navigate to Home instead of going back
    navigation.navigate('Home');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      {/* Custom Header */}
      <View style={[styles.header, {backgroundColor: palette.surface}]}>
        <TouchableOpacity 
          onPress={handleGoBack} 
          style={[styles.backButton, isRTL && styles.backButtonRTL]} 
          activeOpacity={0.7}>
          <View style={[styles.backButtonContainer, {backgroundColor: `${palette.primary}15`}]}>
            <Icon 
              name={isRTL ? 'arrow-forward' : 'arrow-back'} 
              size={20} 
              color={palette.primary} 
            />
          </View>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <View style={[styles.headerIconContainer, {backgroundColor: `${palette.primary}15`}]}>
            <MCI name="map-marker-path" size={24} color={palette.primary} />
          </View>
          <Text style={[styles.headerTitle, {color: palette.text}]}>Track Order</Text>
          <Text style={[styles.headerSubtitle, {color: palette.textSecondary}]}>
            Order #{orderId}
          </Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      <View style={styles.body}>
      <ScrollView
          style={styles.scroll}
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
          <View style={styles.orderSummaryCard}>
            <View style={styles.orderSummaryIcon}>
              <MCI name="shopping-outline" size={22} color={palette.primary} />
            </View>
            <View style={styles.orderSummaryText}>
              <Text style={styles.orderTitle}>Order #{order.id}</Text>
              <Text style={styles.orderSubtitle}>Placed on {order.placed_on}</Text>
              <Text style={styles.orderMeta}>
                <Text style={styles.orderMetaLabel}>Items: </Text>
                <Text style={styles.orderMetaValue}>{itemsCount}</Text>
                <Text style={styles.orderMetaLabel}>   Total: </Text>
                <Text style={styles.orderMetaValue}>{totalText}</Text>
        </Text>
            </View>
          </View>

          <View style={styles.timelineCard}>
            {TIMELINE_STEPS.map((step, idx) => {
              const entry = timelineState.byKey[step.key];
              
              // Step is done if it exists in history with completed: true
              // "Orders Placed" is always done (order was placed)
              const done = step.key === 'placed' 
                ? true // "Orders Placed" is always completed
                : entry?.completed === true;
              
              // Step is active (current step) if it matches the current status and is not done yet
              const isActive = timelineState.activeIndex === idx && !done;
              
              const isPending = !done && !isActive;
              
              // Get subtitle: use date from history, or "Pending", or current status
              let subtitle = 'Pending';
              if (done && entry?.date) {
                subtitle = entry.date;
              } else if (isActive && order?.status) {
                subtitle = order.status;
              }

              const iconColor = done ? palette.primary : (isActive ? palette.primary : palette.textSecondary);
              const circleBg = done ? circleDoneBg : (isActive ? circleDoneBg : circleTodoBg);

              // Determine line colors based on completed steps
              // Previous line is done if previous step is completed
              const prevStepKey = idx > 0 ? TIMELINE_STEPS[idx - 1].key : null;
              const prevStepDone = prevStepKey 
                ? (prevStepKey === 'placed' || timelineState.byKey[prevStepKey]?.completed === true)
                : false;
              
              // Next line is done if current step is done
              const nextLineDone = done;

              return (
                <View key={step.key} style={styles.timelineRow}>
                  <View style={styles.timelineLeft}>
                    {idx > 0 && (
                      <View
                        style={[
                          styles.timelineLine,
                          {
                            backgroundColor: prevStepDone ? doneLine : todoLine,
                          },
                        ]}
                      />
                    )}
                    <View style={[styles.timelineCircle, {backgroundColor: circleBg}]}>
                      <MCI name={step.icon} size={18} color={iconColor} />
                    </View>
                    {idx < TIMELINE_STEPS.length - 1 && (
                      <View
                        style={[
                          styles.timelineLine,
                          {
                            backgroundColor: nextLineDone ? doneLine : todoLine,
                          },
                        ]}
                      />
                    )}
                  </View>

                  <View style={styles.timelineRight}>
                    <Text style={styles.timelineTitle}>{step.title}</Text>
                    <Text style={[styles.timelineSubtitle, isPending ? styles.pendingText : undefined]}>
                      {subtitle}
                    </Text>
                    {idx < TIMELINE_STEPS.length - 1 && <View style={styles.rowDivider} />}
                  </View>
                </View>
              );
            })}
          </View>
      </ScrollView>

        <TouchableOpacity style={styles.goBackButton} activeOpacity={0.85} onPress={handleGoBack}>
          <Text style={styles.goBackText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const createStyles = (theme: any, isRTL: boolean) => {
  const palette = theme.colors;

  // Screenshot-like neutrals
  const pageBg = theme.name === 'dark' ? palette.background : '#F3F5F7';
  const cardBg = theme.name === 'dark' ? palette.surface : '#FFFFFF';
  const divider = theme.name === 'dark' ? palette.border : 'rgba(0,0,0,0.08)';
  const softGreen = theme.name === 'dark' ? `${palette.primary}22` : '#EAF7E6';
  const softGray = theme.name === 'dark' ? palette.surface : '#EFF2F5';
  const doneLine = palette.primary;
  const todoLine = theme.name === 'dark' ? palette.border : '#D6DCE3';

  return StyleSheet.create({
  safeArea: {
    flex: 1,
      backgroundColor: pageBg,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: theme.name === 'dark' ? palette.border : 'rgba(0,0,0,0.06)',
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 2,
    },
    backButton: {
      width: 40,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
    },
    backButtonRTL: {
      transform: [{scaleX: -1}],
    },
    backButtonContainer: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerCenter: {
      flex: 1,
      alignItems: 'center',
      gap: 6,
    },
    headerIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: '800',
      textAlign: 'center',
    },
    headerSubtitle: {
      fontSize: 12,
      fontWeight: '600',
      textAlign: 'center',
    },
    headerRight: {
      width: 40,
      height: 40,
    },
    body: {
      flex: 1,
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 16,
    },
    scroll: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 14,
    },

    orderSummaryCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: cardBg,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: divider,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: theme.name === 'dark' ? 0.18 : 0.06,
      shadowRadius: 8,
      elevation: 3,
      marginBottom: 12,
    },
    orderSummaryIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: softGreen,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    orderSummaryText: {
      flex: 1,
    },
    orderTitle: {
    fontSize: 18,
      fontWeight: '800',
      color: palette.text,
  },
    orderSubtitle: {
      marginTop: 3,
    fontSize: 13,
      color: palette.textSecondary,
      fontWeight: '500',
    },
    orderMeta: {
      marginTop: 6,
      fontSize: 13,
      color: palette.textSecondary,
      fontWeight: '600',
    },
    orderMetaLabel: {
      color: palette.textSecondary,
      fontWeight: '600',
    },
    orderMetaValue: {
      color: palette.text,
      fontWeight: '800',
    },

    timelineCard: {
      backgroundColor: cardBg,
      borderRadius: 12,
      paddingVertical: 8,
      paddingHorizontal: 12,
    borderWidth: 1,
      borderColor: divider,
      shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
      shadowOpacity: theme.name === 'dark' ? 0.18 : 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
    timelineRow: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    timelineLeft: {
      width: 48,
      alignItems: 'center',
    },
    timelineCircle: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center',
      justifyContent: 'center',
    },
    circleDone: {
      backgroundColor: softGreen,
    },
    circleTodo: {
      backgroundColor: softGray,
    },
    timelineLine: {
      width: 3,
      flexGrow: 1,
    },
    lineDone: {
      backgroundColor: doneLine,
    },
    lineTodo: {
      backgroundColor: todoLine,
    },
    timelineRight: {
      flex: 1,
      paddingVertical: 12,
      paddingLeft: 6,
    },
    timelineTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: palette.text,
  },
    timelineSubtitle: {
      marginTop: 2,
      fontSize: 13,
      fontWeight: '600',
      color: palette.textSecondary,
    },
    pendingText: {
      color: palette.textSecondary,
      fontWeight: '600',
    },
    rowDivider: {
      marginTop: 12,
      height: 1,
      backgroundColor: divider,
    },

    goBackButton: {
      height: 52,
      borderRadius: 12,
      backgroundColor: palette.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 12,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 6},
      shadowOpacity: theme.name === 'dark' ? 0.24 : 0.12,
      shadowRadius: 10,
      elevation: 4,
    },
    goBackText: {
      fontSize: 18,
      fontWeight: '800',
      color: '#fff',
  },
});
};

export default TrackOrderScreen;
