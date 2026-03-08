import React, {memo} from 'react';
import {StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';
import {AppTheme} from '../../theme/themes';
import colors from '../../theme/colors';

interface DrawerItemProps {
  label: string;
  icon: string;
  isActive?: boolean;
  onPress: () => void;
  showArrow?: boolean;
}

const DrawerItemComponent: React.FC<DrawerItemProps> = ({
  label,
  icon,
  isActive = false,
  onPress,
  showArrow = true,
}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;
  const styles = createStyles(theme, isRTL, isActive);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.85}
      hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
      <View style={[styles.content, isRTL && styles.contentRTL]}>
        <View style={[styles.iconContainer, isActive && styles.iconContainerActive]}>
          <Icon
            name={icon}
            size={22}
            color={isActive ? palette.primary : palette.textSecondary}
          />
        </View>
        <Text
          style={[styles.label, isActive && styles.labelActive]}
          numberOfLines={1}
          textAlign={isRTL ? 'right' : 'left'}>
          {label}
        </Text>
      </View>
      {showArrow && (
        <Feather
          name={isRTL ? 'chevron-left' : 'chevron-right'}
          size={18}
          color={isActive ? palette.primary : palette.textSecondary}
          style={styles.arrow}
        />
      )}
    </TouchableOpacity>
  );
};

export const DrawerItem = memo(DrawerItemComponent);

const createStyles = (theme: AppTheme, isRTL: boolean, isActive: boolean) => {
  const palette = theme.colors;
  const baseItemBackground = theme.name === 'dark' ? palette.surface : palette.card;
  const activeBackground =
    theme.name === 'dark' ? `${palette.primary}33` : `${palette.primary}12`;
  const baseShadowOpacity = theme.name === 'dark' ? 0.15 : 0.05;
  const activeShadowOpacity = theme.name === 'dark' ? 0.35 : 0.15;

  return StyleSheet.create({
    container: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      paddingHorizontal: 16,
      borderRadius: 16,
      marginBottom: 8,
      backgroundColor: isActive ? activeBackground : baseItemBackground,
      borderWidth: 1,
      borderColor: isActive ? palette.primary : palette.border,
      shadowColor: colors.shadowDark,
      shadowOpacity: isActive ? activeShadowOpacity : baseShadowOpacity,
      shadowRadius: isActive ? 8 : 6,
      shadowOffset: {width: 0, height: isActive ? 2 : 0},
      elevation: isActive ? 3 : 1,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    contentRTL: {
      flexDirection: 'row-reverse',
    },
    iconContainer: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: isActive
        ? `${palette.primary}20`
        : theme.name === 'dark'
        ? `${palette.textSecondary}15`
        : `${palette.textSecondary}08`,
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconContainerActive: {
      backgroundColor: `${palette.primary}25`,
    },
    label: {
      marginLeft: isRTL ? 0 : 14,
      marginRight: isRTL ? 14 : 0,
      fontSize: 16,
      color: isActive ? palette.primary : palette.text,
      fontWeight: isActive ? '700' : '600',
      flex: 1,
    },
    labelActive: {
      color: palette.primary,
    },
    arrow: {
      opacity: isActive ? 1 : 0.6,
    },
  });
};
