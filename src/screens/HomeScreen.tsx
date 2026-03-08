import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  FlatList,
  RefreshControl,
  Image,
} from 'react-native';
import {useNavigation, DrawerActions} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {SafeAreaView} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import LoadingComponent from '../components/LoadingComponent';
import {useDashboard} from '../hooks/useDashboard';
import {resolveAssetUrl} from '../utils/media';
import {useCurrentUser} from '../hooks/useCurrentUser';
import {api} from '../services/api';
import {usePendingAnnouncement} from '../hooks/useAnnouncements';
import {useTheme} from '../context/ThemeContext';
import {AppTheme} from '../theme/themes';
import {useCurrency} from '../hooks/useCurrency';

const HomeScreen: React.FC = () => {
  const navigation = useNavigation();
  const {data, isLoading, isRefetching, error, refetch} = useDashboard();
  const {data: currentUser} = useCurrentUser();
  const {data: pendingAnnouncement} = usePendingAnnouncement(currentUser?.id);
  const lastShownAnnouncementId = React.useRef<number | null>(null);

  const {theme} = useTheme();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;
  const styles = React.useMemo(() => createStyles(theme), [theme]);

  const summary = data?.summary;
  const upcomingEvent = data?.upcomingEvent;
  const recentActivity = data?.recentActivity ?? [];
  const user = data?.user;
  const quickActions = data?.quickActions ?? {
    canAddEvent: false,
    canRecordPayment: false,
    canAddExpense: false,
  };

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const navigateToProfile = () => {
    // @ts-ignore
    navigation.navigate('Main', {screen: 'Profile'});
  };

  const navigateToEvent = () => {
    // @ts-ignore
    navigation.navigate('Main', {screen: 'Events'});
  };

  const navigateToSummary = () => {
    // @ts-ignore
    navigation.navigate('Main', {screen: 'Summary'});
  };

  const navigateToAddEvent = () => {
    // @ts-ignore
    navigation.navigate('Main', {screen: 'Activities'});
  };

  const navigateToAddExpense = () => {
    // @ts-ignore
    navigation.navigate('Main', {screen: 'Expenses'});
  };

  const navigateToRecordPayment = () => {
    // @ts-ignore
    navigation.navigate('Main', {screen: 'MonthlyCollection'});
  };

  const handleDashboardSummaryTest = React.useCallback(async () => {
    try {
      Toast.show({
        type: 'info',
        text1: 'Dashboard',
        text2: 'Fetching summary...',
      });

      const response = await api.get('/api/v1/dashboard');
      const summaryPayload =
        response?.data?.data?.summary ?? response?.data?.summary ?? null;

      Toast.show({
        type: 'success',
        text1: `Dashboard (${response.status})`,
        text2: summaryPayload?.month
          ? `Month: ${summaryPayload.month}`
          : 'Summary loaded (see logs)',
      });

      console.log('[HomeScreen] Dashboard summary test response:', response);
    } catch (err: any) {
      console.error('[HomeScreen] Dashboard summary test failed:', err);
      Toast.show({
        type: 'error',
        text1: 'Dashboard',
        text2: err?.message || 'Failed to fetch summary',
      });
    }
  }, []);

  const avatarUri = resolveAssetUrl(
    currentUser?.avatarUrl ?? user?.avatarUrl,
  );

  React.useEffect(() => {
    if (
      pendingAnnouncement?.id &&
      pendingAnnouncement.id !== lastShownAnnouncementId.current
    ) {
      lastShownAnnouncementId.current = pendingAnnouncement.id;
      // @ts-ignore
      navigation.navigate('Announcement', {
        announcement: pendingAnnouncement,
        userId: currentUser?.id,
        onClose: () => {
          // @ts-ignore
          navigation.navigate('Home');
        },
      });
    }

    if (!pendingAnnouncement) {
      lastShownAnnouncementId.current = null;
    }
  }, [pendingAnnouncement, navigation, currentUser?.id]);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      header: () => (
        <SafeAreaView style={styles.headerSafeArea} edges={['top']}>
          <View style={styles.headerContainer}>
            <View style={styles.headerRow}>
              <TouchableOpacity
                style={styles.drawerIcon}
                onPress={openDrawer}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Icon name="menu" size={28} color={palette.primary} />
              </TouchableOpacity>
              <Text style={styles.headerTitle} allowFontScaling={false}>
                Motive Crew
              </Text>
              <TouchableOpacity
                style={styles.profileIcon}
                onPress={navigateToProfile}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                {avatarUri ? (
                  <Image
                    source={{uri: avatarUri}}
                    style={styles.headerAvatar}
                    resizeMode="cover"
                  />
                ) : (
                  <Icon name="account-circle" size={32} color={palette.primary} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      ),
    });
  }, [
    navigation,
    avatarUri,
    styles.headerContainer,
    styles.headerRow,
    styles.drawerIcon,
    styles.headerTitle,
    styles.profileIcon,
    styles.headerAvatar,
    openDrawer,
    navigateToProfile,
    palette.primary,
  ]);

  const renderSummaryCard = (
    icon: string,
    title: string,
    value: string,
    subtitle: string,
    onPress?: () => void,
  ) => (
    <TouchableOpacity
      style={styles.summaryCard}
      onPress={onPress}
      activeOpacity={0.7}>
      <View style={styles.cardIconContainer}>
        <Text style={styles.cardIcon}>{icon}</Text>
      </View>
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSubtitle}>{subtitle}</Text>
    </TouchableOpacity>
  );

  const renderActivityItem = ({item}: any) => (
    <View style={styles.activityItem}>
      <View style={styles.activityContent}>
        <Text style={styles.activityText}>{item.text}</Text>
        <Text style={styles.activityDate}>
          {item.date ? new Date(item.date).toLocaleDateString() : ''}
        </Text>
      </View>
      <View style={styles.activityIcon}>
        {item.type === 'payment' && <Text>✅</Text>}
        {item.type === 'expense' && <Text>🧾</Text>}
        {item.type === 'event' && <Text>🎉</Text>}
      </View>
    </View>
  );

  const progressPercentage = summary?.progressPercentage ?? 0;

  if (isLoading && !data) {
    return (
      <LoadingComponent
        message="Loading dashboard..."
        showIcon={false}
        overlay={false}
      />
    );
  }

  if (error && !data) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.errorTitle}>Unable to load dashboard</Text>
        <Text style={styles.errorSubtitle}>
          Please check your connection and try again.
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => refetch()}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatCurrency = (value?: number) =>
    typeof value === 'number' ? formatFromSar(value) : '--';

  const handleRefresh = () => {
    refetch();
  };

  const progressText = summary
    ? `${summary.membersPaid}/${summary.totalMembers} members`
    : 'No data';

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isRefetching} onRefresh={handleRefresh} />
      }>
      {/* Welcome Section */}
      <View style={styles.welcomeSection}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleDashboardSummaryTest}>
          <Text style={styles.welcomeText}>
            Welcome, {user?.name ?? 'Crew Member'} 👋
          </Text>
        </TouchableOpacity>
        <Text style={styles.monthText}>
          {summary?.month ?? 'This Month'} Overview
        </Text>
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryGrid}>
        {renderSummaryCard(
          '💰',
          'Total Collected',
          formatCurrency(summary?.totalCollected),
          summary
            ? `From ${summary.membersPaid} members`
            : 'Collection data unavailable',
        )}
        {renderSummaryCard(
          '💸',
          'Total Spent',
          formatCurrency(summary?.totalSpent),
          'This month expenses',
        )}
        {renderSummaryCard(
          '🧮',
          'Balance Left',
          formatCurrency(summary?.balance),
          'Available funds',
          navigateToSummary,
        )}
        {renderSummaryCard(
          '🎉',
          'Events Count',
          summary?.eventsCount?.toString() ?? '--',
          'This month events',
          navigateToEvent,
        )}
      </View>

      {/* Progress Bar */}
      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Monthly Collection Progress</Text>
          <Text style={styles.progressText}>{progressText}</Text>
        </View>
        <View style={styles.progressBarContainer}>
          <View
            style={[
              styles.progressBar,
              {width: `${Math.min(100, progressPercentage)}%`},
            ]}></View>
        </View>
        <Text style={styles.progressPercentage}>
          {Math.round(progressPercentage)}% Complete
        </Text>
      </View>

      {/* Upcoming Event Section */}
      {upcomingEvent && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Event</Text>
          <TouchableOpacity
            style={styles.eventCard}
            onPress={navigateToEvent}
            activeOpacity={0.7}>
            <View style={styles.eventHeader}>
              <Text style={styles.eventName}>{upcomingEvent.name}</Text>
              <Text style={styles.eventType}>{upcomingEvent.type}</Text>
            </View>
            <View style={styles.eventDetails}>
              <View style={styles.eventDetailRow}>
                <Icon name="calendar-today" size={16} color={palette.textSecondary} />
                <Text style={styles.eventDetailText}>
                  {upcomingEvent.date}{' '}
                  {upcomingEvent.time ? `at ${upcomingEvent.time}` : ''}
                </Text>
              </View>
              <View style={styles.eventDetailRow}>
                <Icon name="location-on" size={16} color={palette.textSecondary} />
                <Text style={styles.eventDetailText}>
                  {upcomingEvent.location ?? 'TBD'}
                </Text>
              </View>
              <View style={styles.eventDetailRow}>
                <Icon name="people" size={16} color={palette.textSecondary} />
                <Text style={styles.eventDetailText}>
                  {upcomingEvent.participants} participants
                </Text>
              </View>
            </View>
            <TouchableOpacity style={styles.viewDetailsButton}>
              <Text style={styles.viewDetailsText}>View Details</Text>
              <Icon name="arrow-forward" size={16} color={palette.primary} />
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      )}

      {/* Recent Activity Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {recentActivity.length > 0 ? (
          <FlatList
            data={recentActivity.map((item, index) => ({
              key: `${item.type}-${item.text}-${index}`,
              ...item,
            }))}
            renderItem={renderActivityItem}
            keyExtractor={item => item.key}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No recent activity yet</Text>
          </View>
        )}
      </View>

      {/* Quick Actions Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.quickActionsContainer}>
          {quickActions.canAddEvent ? (
            <>
              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={navigateToAddEvent}
                activeOpacity={0.7}>
                <View style={styles.quickActionIcon}>
                  <Text style={styles.quickActionEmoji}>➕</Text>
                </View>
                <Text style={styles.quickActionText}>Add Event</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={navigateToRecordPayment}
                activeOpacity={0.7}>
                <View style={styles.quickActionIcon}>
                  <Text style={styles.quickActionEmoji}>💵</Text>
                </View>
                <Text style={styles.quickActionText}>Record Payment</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={navigateToAddExpense}
                activeOpacity={0.7}>
                <View style={styles.quickActionIcon}>
                  <Text style={styles.quickActionEmoji}>🧾</Text>
                </View>
                <Text style={styles.quickActionText}>Add Expense</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={navigateToEvent}
                activeOpacity={0.7}>
                <View style={styles.quickActionIcon}>
                  <Text style={styles.quickActionEmoji}>🎟️</Text>
                </View>
                <Text style={styles.quickActionText}>View All Events</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.quickActionButton}
                onPress={navigateToSummary}
                activeOpacity={0.7}>
                <View style={styles.quickActionIcon}>
                  <Text style={styles.quickActionEmoji}>📊</Text>
                </View>
                <Text style={styles.quickActionText}>Monthly Report</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: palette.background,
    },
    centerContent: {
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    errorTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: palette.text,
      marginBottom: 8,
      textAlign: 'center',
    },
    errorSubtitle: {
      fontSize: 14,
      color: palette.textSecondary,
      textAlign: 'center',
      marginBottom: 16,
    },
    retryButton: {
      paddingHorizontal: 24,
      paddingVertical: 12,
      borderRadius: 10,
      backgroundColor: palette.primary,
    },
    retryButtonText: {
      color: palette.surface,
      fontWeight: '600',
      fontSize: 14,
    },
    headerSafeArea: {
      backgroundColor: palette.surface,
    },
    headerContainer: {
      backgroundColor: palette.surface,
      paddingTop: 10,
      paddingBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 4,
    },
    drawerIcon: {
      marginRight: 12,
      padding: 4,
    },
    profileIcon: {
      marginLeft: 'auto',
      padding: 4,
    },
    headerAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: palette.text,
      flex: 1,
      textAlign: 'center',
    },
    welcomeSection: {
      padding: 20,
      backgroundColor: palette.surface,
      marginBottom: 2,
    },
    welcomeText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: palette.text,
      marginBottom: 4,
    },
    monthText: {
      fontSize: 16,
      color: palette.textSecondary,
    },
    summaryGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      padding: 10,
      backgroundColor: palette.surface,
      marginBottom: 2,
    },
    summaryCard: {
      width: '48%',
      backgroundColor: palette.card,
      borderRadius: 12,
      padding: 16,
      margin: '1%',
      borderWidth: 1,
      borderColor: palette.border,
    },
    cardIconContainer: {
      marginBottom: 8,
    },
    cardIcon: {
      fontSize: 32,
    },
    cardValue: {
      fontSize: 22,
      fontWeight: 'bold',
      color: palette.primary,
      marginBottom: 4,
    },
    cardTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: palette.text,
      marginBottom: 2,
    },
    cardSubtitle: {
      fontSize: 12,
      color: palette.textSecondary,
    },
    progressSection: {
      padding: 20,
      backgroundColor: palette.surface,
      marginBottom: 2,
    },
    progressHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    progressTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: palette.text,
    },
    progressText: {
      fontSize: 14,
      color: palette.textSecondary,
    },
    progressBarContainer: {
      height: 8,
      backgroundColor: palette.border,
      borderRadius: 4,
      overflow: 'hidden',
      marginBottom: 8,
    },
    progressBar: {
      height: '100%',
      backgroundColor: palette.primary,
      borderRadius: 4,
    },
    progressPercentage: {
      fontSize: 12,
      color: palette.textSecondary,
      textAlign: 'right',
    },
    section: {
      padding: 20,
      backgroundColor: palette.surface,
      marginBottom: 2,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: palette.text,
      marginBottom: 16,
    },
    eventCard: {
      backgroundColor: palette.card,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: palette.border,
    },
    eventHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    eventName: {
      fontSize: 18,
      fontWeight: 'bold',
      color: palette.text,
      flex: 1,
    },
    eventType: {
      fontSize: 12,
      color: palette.secondary,
      backgroundColor: `${palette.secondary}20`,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      fontWeight: '600',
    },
    eventDetails: {
      marginBottom: 12,
    },
    eventDetailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    eventDetailText: {
      fontSize: 14,
      color: palette.text,
      marginLeft: 8,
    },
    viewDetailsButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      borderTopWidth: 1,
      borderTopColor: palette.border,
      marginTop: 8,
    },
    viewDetailsText: {
      fontSize: 14,
      color: palette.primary,
      fontWeight: '600',
      marginRight: 4,
    },
    emptyCard: {
      backgroundColor: palette.card,
      borderRadius: 12,
      padding: 24,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: palette.border,
    },
    emptyText: {
      fontSize: 14,
      color: palette.textSecondary,
      textAlign: 'center',
    },
    activityItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: palette.border,
    },
    activityContent: {
      flex: 1,
    },
    activityText: {
      fontSize: 14,
      color: palette.text,
      marginBottom: 4,
    },
    activityDate: {
      fontSize: 12,
      color: palette.textSecondary,
    },
    activityIcon: {
      marginLeft: 12,
      width: 32,
      alignItems: 'center',
    },
    quickActionsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      flexWrap: 'wrap',
    },
    quickActionButton: {
      alignItems: 'center',
      width: '30%',
      marginBottom: 16,
    },
    quickActionIcon: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: `${palette.primary}20`,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8,
    },
    quickActionEmoji: {
      fontSize: 28,
    },
    quickActionText: {
      fontSize: 12,
      color: palette.text,
      textAlign: 'center',
      fontWeight: '500',
    },
    bottomSpacer: {
      height: 20,
    },
  });
};

export default HomeScreen;
