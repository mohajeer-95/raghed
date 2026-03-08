import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import {ActiveOrder} from '../../data/mockEcommerceData';
import colors from '../../theme/colors';

interface IncomingOrderBarProps {
  order: ActiveOrder;
  onPress?: (orderId: string) => void;
}

const IncomingOrderBar: React.FC<IncomingOrderBarProps> = ({
  order,
  onPress,
}) => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const styles = React.useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const handlePress = () => {
    // Mock ID for testing navigation to TrackOrder screen
    const mockOrderId = '23';
    onPress?.(mockOrderId);
    // Original code (commented for testing):
    // onPress?.(String(order.orderNumber || order.id));
  };

  const statusText = t('home.order.incoming', {
    orderNumber: order.orderNumber,
    status: order.status,
  });

  const etaText = order.estimatedTime
    ? t('home.order.estimatedTime', {time: order.estimatedTime})
    : null;

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      style={styles.container}>
      <View style={styles.content}>
        {isRTL ? (
          <>
            <Icon
              name="chevron-left"
              size={24}
              color={theme.colors.textSecondary}
            />
            <View style={styles.textContainer}>
              <Text style={styles.statusText} numberOfLines={1} ellipsizeMode="tail">
                {statusText}
              </Text>
              {etaText && (
                <Text style={styles.etaText} numberOfLines={1} ellipsizeMode="tail">
                  {etaText}
                </Text>
              )}
            </View>
            <Icon
              name="local-shipping"
              size={22}
              color={colors.error}
              style={styles.truckIcon}
            />
          </>
        ) : (
          <>
            <Icon
              name="local-shipping"
              size={22}
              color={colors.error}
              style={styles.truckIcon}
            />
            <View style={styles.textContainer}>
              <Text style={styles.statusText} numberOfLines={1} ellipsizeMode="tail">
                {statusText}
              </Text>
              {etaText && (
                <Text style={styles.etaText} numberOfLines={1} ellipsizeMode="tail">
                  {etaText}
                </Text>
              )}
            </View>
            <Icon
              name="chevron-right"
              size={24}
              color={theme.colors.textSecondary}
            />
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      marginHorizontal: 16,
      marginTop: 1,
      marginBottom: 16,
      borderRadius: 14,
      backgroundColor: palette.surface,
      borderWidth: 1,
      borderColor: palette.border,
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 8},
      shadowOpacity: theme.name === 'dark' ? 0.35 : 0.08,
      shadowRadius: 16,
      elevation: 4,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingHorizontal: 14,
    },
    truckIcon: {
      marginRight: isRTL ? 0 : 12,
      marginLeft: isRTL ? 12 : 0,
    },
    textContainer: {
      flex: 1,
      gap: 2,
    },
    statusText: {
      fontSize: 16,
      fontWeight: '700',
      color: palette.text,
      textAlign: isRTL ? 'right' : 'left',
    },
    etaText: {
      fontSize: 13,
      fontWeight: '500',
      color: palette.textSecondary,
      textAlign: isRTL ? 'right' : 'left',
    },
  });
};

export default IncomingOrderBar;
