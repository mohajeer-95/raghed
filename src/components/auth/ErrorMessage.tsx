import React from 'react';
import {Text, StyleSheet} from 'react-native';
import {useLanguage} from '../../context/LanguageContext';
import colors from '../../theme/colors';

interface ErrorMessageProps {
  message: string;
  style?: any;
}

/**
 * ErrorMessage Component
 * RTL-aware error message display
 */
const ErrorMessage: React.FC<ErrorMessageProps> = ({message, style}) => {
  const {isRTL} = useLanguage();
  const styles = createStyles(isRTL);

  if (!message) {
    return null;
  }

  return <Text style={[styles.error, style]}>{message}</Text>;
};

const createStyles = (isRTL: boolean) =>
  StyleSheet.create({
    error: {
      color: colors.error,
      fontSize: 13,
      marginTop: 6,
      textAlign: isRTL ? 'right' : 'left',
    },
  });

export default ErrorMessage;
