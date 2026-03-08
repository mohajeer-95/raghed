import React, {useMemo} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {useQuery} from '@tanstack/react-query';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../context/ThemeContext';
import {AppTheme} from '../theme/themes';
import {orderService, OrderListItem} from '../services/orders';
import {useCurrency} from '../hooks/useCurrency';

const MyOrdersScreen: React.FC = () => {
  const navigation = useNavigation();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const {formatFromSar} = useCurrency();

  const {data: orders, isLoading, isRefetching, refetch} = useQuery<OrderListItem[]>({
    queryKey: ['orders'],
    queryFn: () => orderService.list(),
  });

  const handleBack = () => {
    navigation.goBack();
  };

  const handleOrderPress = (orderId: number) => {
    // @ts-ignore
    navigation.navigate('TrackOrder', {orderId: String(orderId)});
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={palette.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Orders</Text>
        <View style={styles.headerRight} />
      </View>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={undefined}>
        {isLoading && !orders ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={palette.primary} />
            <Text style={styles.loadingText}>Loading orders...</Text>
          </View>
        ) : orders && orders.length > 0 ? (
          orders.map(order => {
            const history = order.order_history ?? [];
            const lastStatus =
              history.length > 0 ? history[history.length - 1].status : '—';
            return (
              <TouchableOpacity
                key={order.id}
                style={styles.orderCard}
                onPress={() => handleOrderPress(order.id)}
                activeOpacity={0.7}>
                <View style={styles.orderHeader}>
                  <Text style={styles.orderId}>Order #{order.id}</Text>
                  <Text style={styles.orderDate}>{order.placed_on}</Text>
                </View>
                <View style={styles.orderRow}>
                  <Text style={styles.orderLabel}>Items</Text>
                  <Text style={styles.orderValue}>{order.items_count}</Text>
                </View>
                <View style={styles.orderRow}>
                  <Text style={styles.orderLabel}>Total</Text>
                  <Text style={styles.orderValue}>
                    {formatFromSar(Number(order.total ?? 0))}
                  </Text>
                </View>
                <View style={styles.orderRow}>
                  <Text style={styles.orderLabel}>Status</Text>
                  <Text style={styles.orderStatus}>{lastStatus}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={styles.emptyContainer}>
            <Icon name="inventory-2" size={64} color={palette.textSecondary} />
            <Text style={styles.emptyTitle}>No orders yet</Text>
            <Text style={styles.emptyText}>
              Your order history will appear here once you place an order
            </Text>
          </View>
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
      backgroundColor: palette.background,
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
    headerRight: {
      width: 32,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      padding: 20,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 40,
    },
    loadingText: {
      marginTop: 12,
      fontSize: 14,
      color: palette.textSecondary,
    },
    orderCard: {
      borderWidth: 1,
      borderRadius: 16,
      borderColor: palette.border,
      backgroundColor: palette.surface,
      padding: 16,
      marginBottom: 12,
    },
    orderHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    orderId: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.text,
    },
    orderDate: {
      fontSize: 13,
      color: palette.textSecondary,
    },
    orderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 4,
    },
    orderLabel: {
      fontSize: 14,
      color: palette.textSecondary,
    },
    orderValue: {
      fontSize: 14,
      fontWeight: '600',
      color: palette.text,
    },
    orderStatus: {
      fontSize: 14,
      fontWeight: '600',
      color: palette.primary,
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
  });
};

export default MyOrdersScreen;

