import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {BaseToastProps} from 'react-native-toast-message';
import colors from '../theme/colors';

const palette = {
  success: colors.success,
  error: colors.error,
  info: colors.info,
};

const ToastBase: React.FC<
  BaseToastProps & {accentColor: string; icon?: React.ReactNode}
> = ({text1, text2, accentColor, icon}) => (
  <View style={[styles.container, {borderLeftColor: accentColor}]}>
    <View style={styles.iconWrapper}>{icon}</View>
    <View style={styles.textWrapper}>
      {text1 ? <Text style={styles.title}>{text1}</Text> : null}
      {text2 ? <Text style={styles.message}>{text2}</Text> : null}
    </View>
  </View>
);

const SuccessToast: React.FC<BaseToastProps> = props => (
  <ToastBase {...props} accentColor={palette.success} />
);

const ErrorToast: React.FC<BaseToastProps> = props => (
  <ToastBase {...props} accentColor={palette.error} />
);

const InfoToast: React.FC<BaseToastProps> = props => (
  <ToastBase {...props} accentColor={palette.info} />
);

export const toastConfig = {
  success: SuccessToast,
  error: ErrorToast,
  info: InfoToast,
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.white,
    borderLeftWidth: 6,
    shadowColor: colors.shadow,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    marginHorizontal: 16,
  },
  iconWrapper: {
    width: 28,
    alignItems: 'center',
  },
  textWrapper: {
    flex: 1,
    marginLeft: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  message: {
    fontSize: 13,
    color: colors.textTertiary,
    marginTop: 2,
  },
});


