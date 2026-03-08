import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import {useNavigation} from '@react-navigation/native';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import colors from '../../theme/colors';

interface AuthHeaderProps {
  title: string;
  showBack?: boolean;
  onBackPress?: () => void;
}

/**
 * AuthHeader Component
 * RTL-aware header with back button and title
 */
const AuthHeader: React.FC<AuthHeaderProps> = ({
  title,
  showBack = true,
  onBackPress,
}) => {
  const navigation = useNavigation();
  const {isRTL} = useLanguage();
  const {theme} = useTheme();
  const styles = createStyles(theme, isRTL);

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      {showBack && (
        <TouchableOpacity
          onPress={handleBack}
          style={styles.backButton}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Feather
            name={isRTL ? 'arrow-right' : 'arrow-left'}
            size={24}
            color={theme.colors.text}
          />
        </TouchableOpacity>
      )}
      <Text style={styles.title}>{title}</Text>
      {showBack && <View style={styles.spacer} />}
    </View>
  );
};

const createStyles = (theme: any, isRTL: boolean) =>
  StyleSheet.create({
    container: {
      flexDirection: isRTL ? 'row-reverse' : 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 12,
      minHeight: 56,
    },
    backButton: {
      padding: 4,
    },
    title: {
      flex: 1,
      fontSize: 20,
      fontWeight: '700',
      color: theme.colors.text,
      textAlign: 'center',
    },
    spacer: {
      width: 32,
    },
  });

export default AuthHeader;
