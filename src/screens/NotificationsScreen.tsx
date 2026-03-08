import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Alert,
  RefreshControl,
  Share,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTheme} from '../context/ThemeContext';
import {AppTheme} from '../theme/themes';
import colors from '../theme/colors';
import Toast from 'react-native-toast-message';
import {useCurrentUser} from '../hooks/useCurrentUser';
import {useNotifications} from '../hooks/useNotifications';
import LoadingComponent from '../components/LoadingComponent';
import {api} from '../services/api';
import {useNotification} from '../context/NotificationContext';

const NotificationsScreen: React.FC = () => {
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme), [theme]);
  const {data: currentUser} = useCurrentUser();
  const {hasPermission, requestPermission, fcmToken} = useNotification();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const {
    data: notificationsResponse,
    isLoading,
    isRefetching,
    refetch: refetchNotifications,
  } = useNotifications({type: selectedCategory === 'All' ? undefined : selectedCategory});
  const notifications = notificationsResponse?.items ?? [];
  const unreadCount = notificationsResponse?.unreadCount ?? 0;

  const categories = [
    {id: 'All', label: 'All', icon: '🧾'},
    {id: 'payment', label: 'Payments', icon: '💰'},
    {id: 'event', label: 'Events', icon: '📆'},
    {id: 'expense', label: 'Expenses', icon: '🧾'},
    {id: 'announcement', label: 'Announcements', icon: '📢'},
  ];

  const notificationItems = useMemo(() => notifications, [notifications]);

  const formatTimeAgo = (dateString: string | Date): string => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ${days === 1 ? 'day' : 'days'} ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      await api.put(`/api/v1/notifications/${id}/read`);
      refetchNotifications();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to mark as read',
        text2: error?.response?.data?.message || error.message || 'Please try again',
      });
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/api/v1/notifications/read-all');
      Toast.show({type: 'success', text1: 'All notifications marked as read'});
      refetchNotifications();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Failed to mark all as read',
        text2: error?.response?.data?.message || error.message || 'Please try again',
      });
    }
  };

  const handleClearAll = () => {
    Alert.alert('Clear All Notifications', 'Are you sure you want to delete all notifications?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete('/api/v1/notifications');
            Toast.show({type: 'success', text1: 'All notifications cleared'});
            refetchNotifications();
          } catch (error: any) {
            Toast.show({
              type: 'error',
              text1: 'Failed to clear notifications',
              text2: error?.response?.data?.message || error.message || 'Please try again',
            });
          }
        },
      },
    ]);
  };

  const handleDeleteNotification = async (id: number) => {
    try {
      await api.delete(`/api/v1/notifications/${id}`);
      Toast.show({type: 'success', text1: 'Notification deleted'});
      refetchNotifications();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Delete failed',
        text2: error?.response?.data?.message || error.message || 'Please try again',
      });
    }
  };

  const handleNotificationPress = (notification: any) => {
    // Mark as read
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }

    // Navigate to related screen
    Alert.alert(notification.title, notification.message);
  };

  const renderNotificationItem = ({item}: any) => {
    return (
      <TouchableOpacity
        style={[
          styles.notificationCard,
          !item.isRead && styles.notificationCardUnread,
        ]}
        onPress={() => handleNotificationPress(item)}
        activeOpacity={0.7}>
        <View style={styles.notificationContent}>
          <View style={styles.notificationIconContainer}>
            <Text style={styles.notificationIcon}>
              {item.type === 'EVENT'
                ? '📅'
                : item.type === 'PAYMENT'
                ? '💰'
                : item.type === 'EXPENSE'
                ? '🧾'
                : item.type === 'ANNOUNCEMENT'
                ? '📢'
                : '🔔'}
            </Text>
            {!item.isRead && <View style={styles.unreadDot} />}
          </View>
          <View style={styles.notificationTextContainer}>
            <View style={styles.notificationHeader}>
              <Text style={styles.notificationTitle}>{item.title}</Text>
              <TouchableOpacity
                onPress={e => {
                  e.stopPropagation();
                  handleDeleteNotification(item.id);
                }}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Icon name="close" size={18} color={palette.textSecondary} />
              </TouchableOpacity>
            </View>
            <Text style={styles.notificationMessage}>{item.message}</Text>
            <View style={styles.notificationFooter}>
              <Text style={styles.notificationTime}>
                {formatTimeAgo(item.createdAt)}
              </Text>
              {!item.isRead && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>Unread</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <LoadingComponent
        visible={isLoading && !isRefetching}
        overlay
        message="Loading notifications..."
      />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetchNotifications} />
        }>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View>
            <Text style={styles.headerTitle}>Notifications</Text>
            <Text style={styles.headerSubtext}>
              Latest updates for Motive Crew team
            </Text>
          </View>
          <View style={styles.headerActions}>
            {unreadCount > 0 && (
              <TouchableOpacity
                style={styles.headerActionButton}
                onPress={handleMarkAllAsRead}
                activeOpacity={0.7}>
                <Icon name="done-all" size={20} color={palette.primary} />
                <Text style={styles.headerActionText}>Mark all read</Text>
              </TouchableOpacity>
            )}
            {notifications.length > 0 && (
              <TouchableOpacity
                style={styles.headerActionButton}
                onPress={handleClearAll}
                activeOpacity={0.7}>
                <Icon name="delete-sweep" size={20} color={palette.error} />
                <Text style={[styles.headerActionText, {color: palette.error}]}>
                  Clear all
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Dev-only: show FCM token to test Firebase Console */}
        {__DEV__ && (
          <View
            style={[
              styles.devTokenCard,
              {backgroundColor: palette.surface, borderColor: palette.border},
            ]}>
            <View style={styles.devTokenHeader}>
              <Text style={[styles.devTokenTitle, {color: palette.text}]}>FCM Token (Dev)</Text>
              {!hasPermission && (
                <TouchableOpacity
                  style={[styles.devTokenAction, {borderColor: palette.border}]}
                  onPress={async () => {
                    const ok = await requestPermission();
                    Toast.show({
                      type: ok ? 'success' : 'error',
                      text1: ok ? 'Notifications enabled' : 'Permission denied',
                    });
                  }}>
                  <Text style={[styles.devTokenActionText, {color: palette.primary}]}>
                    Enable
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {fcmToken ? (
              <>
                <Text
                  selectable
                  style={[styles.devTokenValue, {color: palette.textSecondary}]}>
                  {fcmToken}
                </Text>
                <TouchableOpacity
                  style={[styles.devTokenShare, {borderColor: palette.border}]}
                  onPress={async () => {
                    try {
                      await Share.share({message: fcmToken});
                    } catch (e: any) {
                      Toast.show({
                        type: 'error',
                        text1: 'Failed to share token',
                        text2: e?.message || 'Please try again',
                      });
                    }
                  }}>
                  <Icon name="share" size={18} color={palette.primary} />
                  <Text style={[styles.devTokenShareText, {color: palette.primary}]}>
                    Share token
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <Text style={[styles.devTokenHint, {color: palette.textSecondary}]}>
                Token not ready yet. Login + enable notifications, then reopen this screen.
              </Text>
            )}
          </View>
        )}

        {/* Unread Count Badge */}
        {unreadCount > 0 && (
          <View style={styles.unreadCountBadge}>
            <Text style={styles.unreadCountText}>
              {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
            </Text>
          </View>
        )}

        {/* Categories / Tabs */}
        <View style={styles.categoriesSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}>
            {categories.map(category => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryChip,
                  selectedCategory === category.id && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategory(category.id)}>
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text
                  style={[
                    styles.categoryText,
                    selectedCategory === category.id &&
                      styles.categoryTextActive,
                  ]}>
                  {category.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Notifications List */}
        {notificationItems.length > 0 ? (
          <View style={styles.notificationsSection}>
            <FlatList
              data={notificationItems}
              renderItem={renderNotificationItem}
              keyExtractor={item => item.id.toString()}
              scrollEnabled={false}
            />
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>
              {selectedCategory === 'All' ? '✨' : '🔔'}
            </Text>
            <Text style={styles.emptyStateTitle}>
              {selectedCategory === 'All'
                ? 'All caught up!'
                : 'No notifications'}
            </Text>
            <Text style={styles.emptyStateText}>
              {selectedCategory === 'All'
                ? 'No new notifications for now.'
                : `No ${categories.find(c => c.id === selectedCategory)?.label.toLowerCase()} notifications.`}
            </Text>
          </View>
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollView: {
    flex: 1,
  },
  headerSection: {
    backgroundColor: palette.surface,
    padding: 20,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: palette.text,
    marginBottom: 4,
  },
  headerSubtext: {
    fontSize: 14,
    color: palette.textSecondary,
    marginBottom: 12,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  headerActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: palette.primary,
    gap: 6,
  },
  headerActionText: {
    color: palette.primary,
    fontSize: 14,
    fontWeight: '600',
  },

  devTokenCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 2,
  },
  devTokenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  devTokenTitle: {
    fontSize: 14,
    fontWeight: '800',
  },
  devTokenValue: {
    fontSize: 12,
    lineHeight: 16,
  },
  devTokenHint: {
    fontSize: 12,
    lineHeight: 16,
  },
  devTokenAction: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  devTokenActionText: {
    fontSize: 12,
    fontWeight: '800',
  },
  devTokenShare: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  devTokenShareText: {
    fontSize: 13,
    fontWeight: '800',
  },
  unreadCountBadge: {
    backgroundColor: palette.primary + '20',
    padding: 12,
    marginBottom: 2,
    alignItems: 'center',
  },
  unreadCountText: {
    color: palette.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  categoriesSection: {
    backgroundColor: palette.surface,
    paddingVertical: 12,
    marginBottom: 2,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
    gap: 6,
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: palette.primary,
  },
  categoryIcon: {
    fontSize: 16,
  },
  categoryText: {
    fontSize: 14,
    color: palette.textSecondary,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: colors.white,
  },
  notificationsSection: {
    backgroundColor: palette.surface,
    padding: 16,
    marginBottom: 2,
  },
  notificationCard: {
    backgroundColor: palette.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: palette.border,
  },
  notificationCardUnread: {
    backgroundColor: palette.primary + '08',
    borderLeftWidth: 4,
    borderLeftColor: palette.primary,
  },
  notificationContent: {
    flexDirection: 'row',
  },
  notificationIconContainer: {
    position: 'relative',
    marginRight: 12,
  },
  notificationIcon: {
    fontSize: 32,
  },
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: palette.primary,
    borderWidth: 2,
    borderColor: colors.white,
  },
  notificationTextContainer: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: palette.text,
    flex: 1,
    marginRight: 8,
  },
  notificationMessage: {
    fontSize: 14,
    color: palette.textSecondary,
    marginBottom: 8,
    lineHeight: 20,
  },
  notificationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notificationTime: {
    fontSize: 12,
    color: palette.textSecondary,
  },
  unreadBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: palette.primary + '20',
  },
  unreadBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: palette.primary,
  },
  emptyState: {
    alignItems: 'center',
    padding: 60,
    backgroundColor: palette.surface,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: palette.text,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: palette.textSecondary,
    textAlign: 'center',
  },
  bottomSpacer: {
    height: 20,
  },
  });
};

export default NotificationsScreen;
