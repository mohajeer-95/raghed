import React, {memo, useMemo} from 'react';
import {
  Image,
  LayoutAnimation,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import {useLanguage} from '../../context/LanguageContext';
import {useTheme} from '../../context/ThemeContext';
import {useCurrency} from '../../hooks/useCurrency';
import {AppTheme} from '../../theme/themes';

export type CartOverviewItemRowProps = {
  name: string;
  unitText?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  onIncrease: () => void;
  onDecrease: () => void;
};

const enableLayoutAnimation = () => {
  if (Platform.OS === 'android') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const uiManagerAny: any = UIManager;
    if (uiManagerAny?.setLayoutAnimationEnabledExperimental) {
      uiManagerAny.setLayoutAnimationEnabledExperimental(true);
    }
  }
};

const CartOverviewItemRowComponent: React.FC<CartOverviewItemRowProps> = ({
  name,
  unitText,
  price,
  quantity,
  imageUrl,
  onIncrease,
  onDecrease,
}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {formatFromSar} = useCurrency();
  const palette = theme.colors;
  const styles = useMemo(() => createStyles(theme, isRTL), [theme, isRTL]);

  React.useEffect(() => {
    enableLayoutAnimation();
  }, []);

  const handleIncrease = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onIncrease();
  };

  const handleDecrease = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    onDecrease();
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
          shadowColor: palette.shadow,
        },
      ]}>
      <View style={[styles.row, isRTL && styles.rowRTL]}>
        <View
          style={[
            styles.imageWrap,
            {backgroundColor: `${palette.primary}10`},
            isRTL ? {marginRight: 0, marginLeft: 14} : null,
          ]}>
          {imageUrl ? (
            <Image source={{uri: imageUrl}} style={styles.image} />
          ) : (
            <MaterialIcon name="image" size={22} color={palette.primary} />
          )}
        </View>

        <View style={[styles.info, isRTL ? {paddingRight: 0, paddingLeft: 12} : null]}>
          <Text style={[styles.price, {color: palette.primary}]} numberOfLines={1}>
            {formatFromSar(price)}
          </Text>
          <Text
            style={[styles.name, {color: palette.text}]}
            numberOfLines={1}
            textAlign={isRTL ? 'right' : 'left'}>
            {name}
          </Text>
          {!!unitText && (
            <Text
              style={[styles.unit, {color: palette.textSecondary}]}
              numberOfLines={1}
              textAlign={isRTL ? 'right' : 'left'}>
              {unitText}
            </Text>
          )}
        </View>

        <View
          style={[
            styles.stepper,
            {
              borderColor: palette.border,
              backgroundColor: palette.surface,
              borderStartColor: palette.border,
              borderStartWidth: 1,
            },
          ]}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Increase quantity"
            onPress={handleIncrease}
            activeOpacity={0.75}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
            style={[styles.stepperBtnTop, {borderBottomColor: palette.border}]}>
            <MaterialIcon name="add" size={20} color={palette.primary} />
          </TouchableOpacity>

          <View style={[styles.stepperMid, {borderBottomColor: palette.border}]}>
            <Text style={[styles.qtyText, {color: palette.text}]}>{quantity}</Text>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Decrease quantity"
            onPress={handleDecrease}
            activeOpacity={0.75}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
            style={styles.stepperBtnBottom}>
            <MaterialIcon name="remove" size={20} color={palette.primary} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export const CartOverviewItemRow = memo(CartOverviewItemRowComponent);

const createStyles = (theme: AppTheme, isRTL: boolean) => {
  return StyleSheet.create({
    card: {
      minHeight: 70,
      borderWidth: 1,
      borderRadius: 12,
      paddingVertical: 10,
      paddingLeft: 18,
      paddingRight: 12,
      marginBottom: 12,
      shadowOffset: {width: 0, height: 6},
      shadowOpacity: 0.06,
      shadowRadius: 12,
      elevation: 3,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    rowRTL: {
      flexDirection: 'row-reverse',
    },
    imageWrap: {
      width: 60,
      height: 60,
      borderRadius: 999,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      marginRight: 14,
    },
    image: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    info: {
      flex: 1,
      paddingRight: 12,
    },
    price: {
      fontSize: 14,
      fontWeight: '800',
      marginBottom: 2,
      letterSpacing: 0.2,
      textAlign: isRTL ? 'right' : 'left',
    },
    name: {
      fontSize: 16,
      fontWeight: '800',
      marginBottom: 2,
      letterSpacing: -0.2,
    },
    unit: {
      fontSize: 12,
      fontWeight: '600',
      opacity: 0.9,
    },
    stepper: {
      width: 56,
      borderRadius: 10,
      borderWidth: 0,
      overflow: 'hidden',
    },
    stepperBtnTop: {
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
      borderBottomWidth: 1,
    },
    stepperMid: {
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
      borderBottomWidth: 1,
    },
    stepperBtnBottom: {
      height: 30,
      alignItems: 'center',
      justifyContent: 'center',
    },
    qtyText: {
      fontSize: 15,
      fontWeight: '800',
    },
  });
};


