import React from 'react';
import {
  View,
  Image,
  StyleSheet,
  ActivityIndicator,
  Text,
  Modal,
} from 'react-native';
import {useTheme} from '../context/ThemeContext';
import {AppTheme} from '../theme/themes';
import colors from '../theme/colors';

interface LoadingComponentProps {
  message?: string;
  showIcon?: boolean;
  iconSource?: any;
  overlay?: boolean;
  visible?: boolean;
}

const LoadingComponent: React.FC<LoadingComponentProps> = ({
  message,
  showIcon = true,
  iconSource,
  overlay = false,
  visible = true,
}) => {
  const {theme} = useTheme();
  const palette = theme.colors;
  const styles = React.useMemo(() => createStyles(theme), [theme]);

  if (!visible) {
    return null;
  }

  const content = (
    <View style={[styles.container, overlay && styles.overlayContainer]}>
      <View style={[styles.card, overlay && styles.overlayCard]}>
        {showIcon && iconSource ? (
          <Image source={iconSource} style={styles.icon} resizeMode="contain" />
        ) : null}
        <ActivityIndicator
          size="large"
          color={palette.primary}
          style={styles.spinner}
        />
        {message ? <Text style={styles.message}>{message}</Text> : null}
      </View>
    </View>
  );

  if (overlay) {
    return (
      <Modal visible transparent animationType="fade">
        {content}
      </Modal>
    );
  }

  return content;
};

const createStyles = (theme: AppTheme) => {
  const palette = theme.colors;
  const overlayBackground = theme.name === 'dark' ? colors.overlay : colors.overlaySubtle;
  return StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: palette.background,
    },
    overlayContainer: {
      backgroundColor: overlayBackground,
    },
    card: {
      paddingVertical: 32,
      paddingHorizontal: 24,
      borderRadius: 20,
      backgroundColor: palette.card,
      alignItems: 'center',
      shadowColor: colors.shadow,
      shadowOpacity: theme.name === 'dark' ? 0.4 : 0.1,
      shadowOffset: {width: 0, height: 6},
      shadowRadius: 12,
      elevation: 6,
    },
    overlayCard: {
      width: 240,
    },
    icon: {
      width: 64,
      height: 64,
      marginBottom: 20,
    },
    spinner: {
      marginVertical: 10,
    },
    message: {
      marginTop: 16,
      fontSize: 16,
      color: palette.textSecondary,
      textAlign: 'center',
    },
  });
};

export default LoadingComponent;

