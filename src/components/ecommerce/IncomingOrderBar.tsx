import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import {ActiveOrder} from '../../services/orders';
import colors from '../../theme/colors';

interface IncomingOrderBarProps {
  order: ActiveOrder;
  onPress?: (orderId: string) => void;
}

const IncomingOrderBar: React.FC<IncomingOrderBarProps> = ({order, onPress}) => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = React.useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  const handlePress = () => {
    onPress?.(order.id);
  };

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={handlePress} style={styles.container}>
      <View style={[styles.content, isRTL && styles.contentRTL]}>
        <View style={styles.iconCircle}>
          <Icon name="local-shipping" size={20} color={colors.white} />
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.statusText, isRTL && styles.textRTL]} numberOfLines={1}>
            {t('home.order.incoming', {orderNumber: order.id, status: order.statusName})}
          </Text>
          <Text style={[styles.statusLabel, isRTL && styles.textRTL]} numberOfLines={1}>
            {order.statusName}
          </Text>
        </View>
        <Icon
          name={isRTL ? 'chevron-left' : 'chevron-right'}
          size={24}
          color={palette.textSecondary}
        />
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
      gap: 12,
    },
    contentRTL: {
      flexDirection: 'row-reverse',
    },
    iconCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.info,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textContainer: {
      flex: 1,
      gap: 2,
    },
    statusText: {
      fontSize: 15,
      fontWeight: '700',
      color: palette.text,
    },
    statusLabel: {
      fontSize: 13,
      fontWeight: '500',
      color: palette.primary,
    },
    textRTL: {
      textAlign: 'right',
    },
  });
};

export default IncomingOrderBar;
