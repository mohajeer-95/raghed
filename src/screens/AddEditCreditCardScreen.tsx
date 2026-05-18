import React, {useMemo, useState, useRef} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NavigationProp, RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Toast from 'react-native-toast-message';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {MainStackParamList} from '../types';
import {creditCardService} from '../services/creditCards';
import {useNavigationGuard} from '../utils/navigationGuard';

type RouteProps = RouteProp<MainStackParamList, 'AddEditCreditCard'>;

type CardType = 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';

const detectCardType = (cardNumber: string): CardType => {
  const cleaned = cardNumber.replace(/\s/g, '');
  if (/^4/.test(cleaned)) return 'visa';
  if (/^5[1-5]/.test(cleaned)) return 'mastercard';
  if (/^3[47]/.test(cleaned)) return 'amex';
  if (/^6/.test(cleaned)) return 'discover';
  return 'unknown';
};

const formatCardNumber = (value: string): string => {
  const cleaned = value.replace(/\s/g, '');
  const chunks = cleaned.match(/.{1,4}/g) || [];
  return chunks.join(' ').substring(0, 19); // Max 16 digits + 3 spaces
};

const formatExpiryDate = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length >= 2) {
    // Support MM/YY or MM/YYYY – just insert the slash after month
    return `${cleaned.substring(0, 2)}/${cleaned.substring(2, 6)}`;
  }
  return cleaned;
};

const validateExpiryDate = (expiry: string): boolean => {
  const parts = expiry.split('/');
  if (parts.length !== 2) return false;

  const month = parseInt(parts[0], 10);
  let year = parseInt(parts[1], 10);

  if (isNaN(month) || isNaN(year) || month < 1 || month > 12) {
    return false;
  }

  // If year is 2 digits (MM/YY), convert to 20YY
  if (parts[1].length === 2) {
    year += 2000;
  }

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  if (year < currentYear) return false;
  if (year === currentYear && month < currentMonth) return false;

  return true;
};

const validateCardNumber = (cardNumber: string): boolean => {
  const cleaned = cardNumber.replace(/\s/g, '');
  // Luhn algorithm
  if (cleaned.length < 13 || cleaned.length > 19) return false;
  let sum = 0;
  let isEven = false;
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);
    if (isEven) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    isEven = !isEven;
  }
  return sum % 10 === 0;
};

const AddEditCreditCardScreen: React.FC = () => {
  const {t} = useTranslation();
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<RouteProps>();
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;
  const {isNavigating, handleNavigation} = useNavigationGuard();

  const mode = route.params?.mode ?? 'add';
  const card = route.params?.card;

  const [form, setForm] = useState<{
    name: string;
    card_number: string;
    expiry_date: string;
    is_default: boolean;
    id?: string;
  }>({
    name: card?.name || card?.holder || '',
    card_number: card?.card_number || '',
    expiry_date: card?.expiry_date || '',
    is_default: !!card?.is_default,
    id: card?.id,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [cardType, setCardType] = useState<CardType>('unknown');

  const cardNumberRef = useRef<TextInput>(null);
  const expiryRef = useRef<TextInput>(null);

  const handleChange = (key: keyof typeof form, value: any) => {
    setForm(prev => ({...prev, [key]: value}));
    setErrors(prev => ({...prev, [key]: ''}));
  };

  const handleCardNumberChange = (text: string) => {
    const formatted = formatCardNumber(text);
    handleChange('card_number', formatted);
    setCardType(detectCardType(formatted));
  };

  const handleExpiryChange = (text: string) => {
    const formatted = formatExpiryDate(text);
    handleChange('expiry_date', formatted);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) {
      next.name = t('creditCardForm.validation.nameRequired');
    }
    if (!form.card_number.trim()) {
      next.card_number = t('creditCardForm.validation.cardNumberRequired');
    } else {
      const cleaned = form.card_number.replace(/\s/g, '');
      if (cleaned.length < 13 || cleaned.length > 19) {
        next.card_number = t('creditCardForm.validation.cardNumberLength');
      } else if (!validateCardNumber(form.card_number)) {
        next.card_number = t('creditCardForm.validation.cardNumberInvalid');
      }
    }
    if (!form.expiry_date.trim()) {
      next.expiry_date = t('creditCardForm.validation.expiryRequired');
    } else if (!validateExpiryDate(form.expiry_date)) {
      next.expiry_date = t('creditCardForm.validation.expiryInvalid');
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    // Prevent double taps
    if (submitting || isNavigating) {
      return;
    }
    setSubmitting(true);
    try {
      if (mode === 'edit' && !form.id) {
        throw new Error('Missing card id for update');
      }
      const payload = {
        name: form.name.trim(),
        card_number: form.card_number.replace(/\s/g, ''), // Remove spaces for storage
        expiry_date: form.expiry_date.trim(),
        is_default: form.is_default ? 1 : 0,
      };
      const result =
        mode === 'add'
          ? await creditCardService.create(payload)
          : await creditCardService.update(form.id as string, payload);

      if (payload.is_default && result?.id) {
        try {
          await creditCardService.setDefault(result.id);
          result.is_default = 1;
        } catch (setErr) {
          console.warn('Failed to set default card:', setErr);
        }
      }

      // Check if we should return to FinalReview or go to CreditCards
      const returnTo = route.params?.returnTo;
      handleNavigation(() => {
        if (returnTo === 'FinalReview') {
          // Go back to FinalReview screen
          navigation.goBack();
        } else {
          // Navigate to CreditCards screen (default behavior)
          navigation.navigate('CreditCards', {updatedCard: result, mode});
        }
      });
      Toast.show({
        type: 'success',
        text1:
          mode === 'add'
            ? t('creditCardForm.toast.added')
            : t('creditCardForm.toast.updated'),
      });
    } catch (error: any) {
      const serverErrors =
        error?.response?.data?.errors &&
        Object.values(error.response.data.errors)?.flat?.();
      const message =
        (serverErrors && Array.isArray(serverErrors) && serverErrors[0]) ||
        error?.response?.data?.message ||
        error?.message ||
        t('common.toast.pleaseTryAgain');
      Toast.show({
        type: 'error',
        text1: t('creditCardForm.toast.saveFailed'),
        text2: String(message),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleBack = () => navigation.goBack();

  const isInvalid = useMemo(
    () =>
      submitting ||
      !form.name.trim() ||
      !form.card_number.trim() ||
      !form.expiry_date.trim(),
    [form.name, form.card_number, form.expiry_date, submitting],
  );

  const inputStyle = (field: string, hasError: boolean) => [
    styles.inputContainer,
    {
      borderColor: hasError
        ? palette.error
        : focusedField === field
        ? palette.primary
        : palette.border,
      backgroundColor: palette.surface,
      borderWidth: focusedField === field ? 2 : 1,
      flexDirection: isRTL ? 'row-reverse' : 'row',
    },
  ];

  const iconStyle = [
    styles.inputIcon,
    isRTL ? {marginLeft: 12, marginRight: 0} : {marginRight: 12, marginLeft: 0},
  ];

  const getCardTypeIcon = () => {
    switch (cardType) {
      case 'visa':
        return '💳';
      case 'mastercard':
        return '💳';
      case 'amex':
        return '💳';
      default:
        return null;
    }
  };

  const getCardTypeName = () => {
    switch (cardType) {
      case 'visa':
        return 'Visa';
      case 'mastercard':
        return 'Mastercard';
      case 'amex':
        return 'Amex';
      case 'discover':
        return 'Discover';
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: palette.surface}]}>
      <View style={[styles.header, {borderBottomColor: palette.border, backgroundColor: palette.surface}]}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color={palette.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, {color: palette.text}]}>
          {mode === 'add'
            ? t('creditCardForm.screenTitle.add')
            : t('creditCardForm.screenTitle.edit')}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, {backgroundColor: palette.background}]}
        showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.headerSection}>
        <Text style={[styles.title, {color: palette.text}]}>
            {mode === 'add'
              ? t('creditCardForm.title.add')
              : t('creditCardForm.title.edit')}
          </Text>
          <Text style={[styles.subtitle, {color: palette.textSecondary}]}>
            {mode === 'add'
              ? t('creditCardForm.subtitle.add')
              : t('creditCardForm.subtitle.edit')}
          </Text>
        </View>

        {/* Security Badge */}
        <View style={[styles.securityBadge, {backgroundColor: `${palette.success}15`}]}>
          <Icon name="lock" size={16} color={palette.success} />
          <Text style={[styles.securityText, {color: palette.success}]}>
            {t('creditCardForm.securityBadge')}
        </Text>
        </View>

        {/* Form Fields */}
        <View style={styles.formSection}>
          {/* Name on Card */}
        <View style={styles.field}>
            <Text style={[styles.label, {color: palette.text}]}>
              {t('creditCardForm.fields.nameOnCard')}
            </Text>
            <View style={inputStyle('name', !!errors.name)}>
              <Icon name="person" size={20} color={palette.textSecondary} style={iconStyle} />
          <TextInput
                style={[styles.input, {color: palette.text}]}
            value={form.name}
            onChangeText={text => handleChange('name', text)}
                onFocus={() => setFocusedField('name')}
                onBlur={() => setFocusedField(null)}
            placeholder={t('creditCardForm.placeholders.nameOnCard')}
            placeholderTextColor={palette.textSecondary}
                autoCapitalize="words"
          />
            </View>
            {!!errors.name && (
              <View style={styles.errorContainer}>
                <Icon name="error-outline" size={16} color={palette.error} />
                <Text style={[styles.error, {color: palette.error}]}>{errors.name}</Text>
              </View>
            )}
        </View>

          {/* Card Number */}
        <View style={styles.field}>
            <Text style={[styles.label, {color: palette.text}]}>
              {t('creditCardForm.fields.cardNumber')}
            </Text>
            <View style={inputStyle('card_number', !!errors.card_number)}>
              <Icon name="credit-card" size={20} color={palette.textSecondary} style={iconStyle} />
          <TextInput
                ref={cardNumberRef}
                style={[styles.input, {color: palette.text}]}
            keyboardType="numeric"
            value={form.card_number}
                onChangeText={handleCardNumberChange}
                onFocus={() => setFocusedField('card_number')}
                onBlur={() => setFocusedField(null)}
                placeholder="1234 5678 9012 3456"
            placeholderTextColor={palette.textSecondary}
                maxLength={19}
                secureTextEntry={false}
              />
              {cardType !== 'unknown' && form.card_number.length > 0 && (
                <View style={styles.cardTypeBadge}>
                  <Text style={styles.cardTypeEmoji}>{getCardTypeIcon()}</Text>
                  <Text style={[styles.cardTypeText, {color: palette.textSecondary}]}>
                    {getCardTypeName()}
                  </Text>
                </View>
              )}
            </View>
          {!!errors.card_number && (
              <View style={styles.errorContainer}>
                <Icon name="error-outline" size={16} color={palette.error} />
            <Text style={[styles.error, {color: palette.error}]}>{errors.card_number}</Text>
              </View>
          )}
        </View>

          {/* Expiry Date */}
        <View style={styles.field}>
            <Text style={[styles.label, {color: palette.text}]}>
              {t('creditCardForm.fields.expiryDate')}
            </Text>
            <View style={inputStyle('expiry_date', !!errors.expiry_date)}>
              <Icon name="calendar-today" size={20} color={palette.textSecondary} style={iconStyle} />
          <TextInput
                ref={expiryRef}
                style={[styles.input, {color: palette.text}]}
                keyboardType="numeric"
            value={form.expiry_date}
                onChangeText={handleExpiryChange}
                onFocus={() => setFocusedField('expiry_date')}
                onBlur={() => setFocusedField(null)}
                placeholder="MM/YY"
                placeholderTextColor={palette.textSecondary}
                maxLength={5}
              />
            </View>
          {!!errors.expiry_date && (
              <View style={styles.errorContainer}>
                <Icon name="error-outline" size={16} color={palette.error} />
            <Text style={[styles.error, {color: palette.error}]}>{errors.expiry_date}</Text>
              </View>
          )}
        </View>

          {/* Set as Default Toggle */}
          <View style={[styles.switchRow, {flexDirection: isRTL ? 'row-reverse' : 'row'}]}>
            <View style={styles.switchContent}>
              <Icon name="star" size={20} color={palette.primary} style={styles.switchIcon} />
              <View>
                <Text style={[styles.switchLabel, {color: palette.text}]}>
                  {t('creditCardForm.defaultToggle.label')}
                </Text>
                <Text style={[styles.switchSubtext, {color: palette.textSecondary}]}>
                  {t('creditCardForm.defaultToggle.hint')}
                </Text>
              </View>
            </View>
          <Switch
            value={form.is_default}
            onValueChange={value => handleChange('is_default', value)}
              thumbColor={form.is_default ? palette.primary : palette.textSecondary}
              trackColor={{
                false: palette.border,
                true: `${palette.primary}40`,
              }}
              ios_backgroundColor={palette.border}
          />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsSection}>
          <TouchableOpacity
            style={[
              styles.buttonSecondary,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
            onPress={handleBack}
            disabled={submitting}
            activeOpacity={0.7}>
            <Text style={[styles.buttonSecondaryText, {color: palette.text}]}>
              {t('common.cancel')}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.buttonPrimary,
              {
                backgroundColor: isInvalid ? palette.border : palette.primary,
                shadowColor: isInvalid ? 'transparent' : palette.primary,
              },
            ]}
            onPress={handleSubmit}
            disabled={isInvalid || isNavigating}
            activeOpacity={0.85}>
            {submitting ? (
              <ActivityIndicator color={palette.surface} size="small" />
            ) : (
              <>
                <Icon name="check-circle" size={20} color={palette.surface} />
                <Text style={[styles.buttonPrimaryText, {color: palette.surface}]}>
                {mode === 'add'
                  ? t('creditCardForm.actions.save')
                  : t('creditCardForm.actions.update')}
              </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
    },
  backButton: {
    padding: 4,
  },
    headerTitle: {
      fontSize: 18,
      fontWeight: '700',
      flex: 1,
      textAlign: 'center',
    },
  placeholder: {
    width: 24,
  },
    content: {
      flexGrow: 1,
      padding: 20,
  },
  headerSection: {
    marginBottom: 24,
    },
    title: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 22,
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 24,
    gap: 8,
  },
  securityText: {
    fontSize: 13,
    fontWeight: '600',
  },
  formSection: {
    gap: 24,
    marginBottom: 32,
    },
    field: {
      width: '100%',
    },
    label: {
      fontSize: 14,
      fontWeight: '700',
    marginBottom: 10,
    letterSpacing: 0.2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 52,
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  inputIcon: {
    marginRight: 12,
    marginLeft: 0,
    },
    input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    padding: 0,
    letterSpacing: 0.5,
  },
  cardTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 8,
  },
  cardTypeEmoji: {
    fontSize: 16,
  },
  cardTypeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
    },
    error: {
      fontSize: 12,
      fontWeight: '600',
    },
    switchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 12,
    },
  switchContent: {
      flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  switchIcon: {
    marginRight: 0,
  },
  switchLabel: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  switchSubtext: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionsSection: {
      gap: 12,
    paddingTop: 8,
    paddingBottom: 20,
    },
  buttonSecondary: {
    paddingVertical: 16,
    borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    borderWidth: 1.5,
    },
  buttonSecondaryText: {
    fontSize: 16,
      fontWeight: '700',
    },
  buttonPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 8,
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonPrimaryText: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  });

export default AddEditCreditCardScreen;
