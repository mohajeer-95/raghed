import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Easing,
  Platform,
} from 'react-native';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import colors from '../../theme/colors';

interface PermissionModalProps {
  visible: boolean;
  title: string;
  message: string;
  primaryLabel: string;
  secondaryLabel: string;
  onPrimary: () => void;
  onSecondary: () => void;
  onRequestClose?: () => void;
}

export const PermissionModal: React.FC<PermissionModalProps> = ({
  visible,
  title,
  message,
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
  onRequestClose,
}) => {
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const translateY = React.useRef(new Animated.Value(40)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 40,
          duration: 180,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 160,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible, opacity, translateY]);

  const styles = React.useMemo(
    () => createStyles(theme, isRTL),
    [theme, isRTL],
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onRequestClose || onSecondary}>
      <View style={styles.backdrop}>
        <Animated.View
          style={[
            styles.card,
            {
              opacity,
              transform: [{translateY}],
            },
          ]}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.buttonsRow}>
            <TouchableOpacity
              style={[styles.button, styles.secondaryButton]}
              onPress={onSecondary}>
              <Text style={styles.secondaryLabel}>{secondaryLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={onPrimary}>
              <Text style={styles.primaryLabel}>{primaryLabel}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const createStyles = (theme: any, isRTL: boolean) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.45)',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 24,
    },
    card: {
      width: '100%',
      borderRadius: 18,
      paddingVertical: 20,
      paddingHorizontal: 18,
      backgroundColor: theme?.colors?.card || colors.background || '#fff',
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 4},
      shadowOpacity: 0.18,
      shadowRadius: 12,
      elevation: 6,
    },
    title: {
      fontSize: 18,
      fontWeight: '700',
      color: theme?.colors?.text || colors.textPrimary,
      textAlign: isRTL ? 'right' : 'left',
      marginBottom: 8,
    },
    message: {
      fontSize: 14,
      color: theme?.colors?.textSecondary || colors.textSecondary,
      textAlign: isRTL ? 'right' : 'left',
      lineHeight: 20,
      marginBottom: 18,
    },
    buttonsRow: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      justifyContent: 'flex-end',
      columnGap: 10,
    },
    button: {
      paddingVertical: Platform.OS === 'ios' ? 10 : 8,
      paddingHorizontal: 16,
      borderRadius: 999,
      minWidth: 120,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryButton: {
      backgroundColor: colors.primary,
    },
    secondaryButton: {
      backgroundColor: 'transparent',
      borderWidth: 1,
      borderColor: colors.inputBorder,
    },
    primaryLabel: {
      color: '#fff',
      fontSize: 14,
      fontWeight: '600',
    },
    secondaryLabel: {
      color: theme?.colors?.text || colors.textPrimary,
      fontSize: 14,
      fontWeight: '500',
    },
  });

export default PermissionModal;


