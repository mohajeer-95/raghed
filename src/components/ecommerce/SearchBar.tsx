import React from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Text,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {AppTheme} from '../../theme/themes';
import colors from '../../theme/colors';

interface SearchBarProps {
  placeholder?: string;
  onPress?: () => void;
  onFilterPress?: () => void;
  showFilter?: boolean;
  editable?: boolean;
  value?: string;
  onChangeText?: (text: string) => void;
  onSubmitEditing?: () => void;
  autoFocus?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  searchBarStyle?: StyleProp<ViewStyle>;
}

const SearchBar: React.FC<SearchBarProps> = ({
  placeholder,
  onPress,
  onFilterPress,
  showFilter = true,
  editable = true,
  value,
  onChangeText,
  onSubmitEditing,
  autoFocus = false,
  containerStyle,
  searchBarStyle,
}) => {
  const {t} = useTranslation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const palette = theme.colors;
  const defaultPlaceholder = placeholder || t('home.searchPlaceholder');
  const styles = React.useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  // If onPress is provided, make it clickable (read-only mode)
  if (onPress && !editable) {
    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        style={[styles.container, containerStyle]}>
        <View style={[styles.searchBar, searchBarStyle]}>
          <Icon
            name="search"
            size={22}
            color={palette.textSecondary}
            style={styles.searchIcon}
          />
          <Text style={styles.placeholderText}>{defaultPlaceholder}</Text>
          {showFilter && (
            <TouchableOpacity
              onPress={e => {
                e.stopPropagation();
                onFilterPress?.();
              }}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Icon name="tune" size={22} color={palette.primary} />
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  // Editable search bar (for SearchScreen)
  return (
    <View style={[styles.container, containerStyle]}>
      <View style={[styles.searchBar, searchBarStyle]}>
        <Icon
          name="search"
          size={22}
          color={palette.textSecondary}
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder={defaultPlaceholder}
          placeholderTextColor={palette.textSecondary}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmitEditing}
          autoFocus={autoFocus}
          returnKeyType="search"
          textAlign={isRTL ? 'right' : 'left'}
        />
        {showFilter && (
          <TouchableOpacity
            onPress={onFilterPress}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Icon name="tune" size={22} color={palette.primary} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  const palette = theme.colors;
  return StyleSheet.create({
    container: {
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    searchBar: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      backgroundColor: palette.card,
      borderRadius: 16,
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 12,
      shadowColor: colors.shadow,
      shadowOffset: {width: 0, height: 2},
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
      borderWidth: 1,
      borderColor: palette.border,
    },
    searchIcon: {
      // Icon color set inline
    },
    searchInput: {
      flex: 1,
      fontSize: 16,
      color: palette.text,
      padding: 0,
      textAlign: isRTL ? 'right' : 'left',
    },
    placeholderText: {
      flex: 1,
      fontSize: 16,
      color: palette.textSecondary,
      textAlign: isRTL ? 'right' : 'left',
    },
  });
};

export default SearchBar;
