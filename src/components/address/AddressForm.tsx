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
  Modal,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../../context/ThemeContext';
import {useLanguage} from '../../context/LanguageContext';

export type AddressPayload = {
  id?: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  latitude?: number | null;
  longitude?: number | null;
  default_address?: number;
};

type AddressFormProps = {
  initialValues?: Partial<AddressPayload>;
  mode: 'add' | 'edit';
  submitting?: boolean;
  onSubmit: (payload: AddressPayload) => void;
  onCancel: () => void;
};

const phoneRegex = /^\+?[0-9]{7,15}$/;

// Saudi Arabian cities
const SAUDI_CITIES = [
  'Riyadh',
  'Jeddah',
  'Dammam',
  'Makkah',
  'Madinah',
  'Khobar',
  'Abha',
  'Tabuk',
  'Buraidah',
  'Khamis Mushait',
  'Hail',
  'Najran',
  'Al Jubail',
  'Jazan',
  'Yanbu',
];

const COUNTRY_DEFAULT = 'Saudi Arabia';
const PHONE_COUNTRY_CODE = '+966';

const CityPicker: React.FC<{
  value: string;
  onSelect: (city: string) => void;
  error?: string;
  isRTL: boolean;
  palette: any;
}> = ({value, onSelect, error, isRTL, palette}) => {
  const {t} = useTranslation();
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCities = useMemo(() => {
    if (!searchQuery.trim()) return SAUDI_CITIES;
    return SAUDI_CITIES.filter(city =>
      city.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [searchQuery]);

  return (
    <>
      <TouchableOpacity
        onPress={() => setModalVisible(true)}
        style={[
          styles.inputContainer,
          {
            borderColor: error ? palette.error : palette.border,
            backgroundColor: palette.surface,
            flexDirection: isRTL ? 'row-reverse' : 'row',
          },
        ]}>
        <Icon
          name="location-city"
          size={20}
          color={palette.textSecondary}
          style={isRTL ? {marginLeft: 12, marginRight: 0} : {marginRight: 12, marginLeft: 0}}
        />
        <View style={styles.inputContent}>
          <Text
            style={[
              styles.inputText,
              {color: value ? palette.text : palette.textSecondary},
            ]}>
            {value || t('addressForm.placeholders.selectCity')}
          </Text>
        </View>
        <Icon
          name={isRTL ? 'chevron-left' : 'chevron-right'}
          size={20}
          color={palette.textSecondary}
        />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, {backgroundColor: palette.surface}]}>
            <View style={[styles.modalHeader, {borderBottomColor: palette.border}]}>
              <Text style={[styles.modalTitle, {color: palette.text}]}>
                {t('addressForm.cityPicker.title')}
              </Text>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.modalCloseButton}>
                <Icon name="close" size={24} color={palette.text} />
              </TouchableOpacity>
            </View>

            <View style={[styles.searchContainer, {borderBottomColor: palette.border}]}>
              <Icon name="search" size={20} color={palette.textSecondary} />
              <TextInput
                style={[styles.searchInput, {color: palette.text}]}
                placeholder={t('addressForm.cityPicker.searchPlaceholder')}
                placeholderTextColor={palette.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <FlatList
              data={filteredCities}
              keyExtractor={item => item}
              renderItem={({item}) => (
                <TouchableOpacity
                  onPress={() => {
                    onSelect(item);
                    setModalVisible(false);
                    setSearchQuery('');
                  }}
                  style={[
                    styles.cityItem,
                    {
                      backgroundColor: value === item ? `${palette.primary}15` : 'transparent',
                    },
                  ]}>
                  <Text style={[styles.cityItemText, {color: palette.text}]}>{item}</Text>
                  {value === item && (
                    <Icon name="check" size={20} color={palette.primary} />
                  )}
                </TouchableOpacity>
              )}
              style={styles.cityList}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

export const AddressForm: React.FC<AddressFormProps> = ({
  initialValues,
  mode,
  submitting,
  onSubmit,
  onCancel,
}) => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const {t} = useTranslation();
  const palette = theme.colors;

  const [form, setForm] = useState<AddressPayload>({
    name: initialValues?.name || '',
    phone: initialValues?.phone || '',
    address: initialValues?.address || '',
    city: initialValues?.city || '',
    country: initialValues?.country || COUNTRY_DEFAULT,
    latitude: initialValues?.latitude ?? null,
    longitude: initialValues?.longitude ?? null,
    default_address: initialValues?.default_address ?? 0,
    id: initialValues?.id,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Phone input refs for country code handling
  const phoneInputRef = useRef<TextInput>(null);

  const handleChange = (key: keyof AddressPayload, value: string) => {
    setForm(prev => ({...prev, [key]: value}));
    setErrors(prev => ({...prev, [key]: ''}));
  };

  const handlePhoneChange = (text: string) => {
    // Remove any existing country code to avoid duplication
    if (text.startsWith(PHONE_COUNTRY_CODE)) {
      // Already has country code, just use it as is
      handleChange('phone', text);
      return;
    }

    // If starts with + but not +966, remove it first
    if (text.startsWith('+') && !text.startsWith(PHONE_COUNTRY_CODE)) {
      text = text.substring(1);
    }

    // Auto-add country code if not present
    if (text) {
      if (text.startsWith('0')) {
        // Remove leading 0 and add country code
        text = PHONE_COUNTRY_CODE + text.slice(1);
      } else if (text.startsWith('966')) {
        // Already has 966 without +, add + prefix
        text = PHONE_COUNTRY_CODE + text.substring(3);
      } else if (!text.startsWith(PHONE_COUNTRY_CODE)) {
        // Add country code if not present
        text = PHONE_COUNTRY_CODE + text;
      }
    }
    handleChange('phone', text);
  };

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = t('addressForm.validation.nameRequired');
    if (!form.phone.trim()) next.phone = t('addressForm.validation.phoneRequired');
    else if (!phoneRegex.test(form.phone.trim()))
      next.phone = t('addressForm.validation.phoneInvalid');
    if (!form.address.trim()) next.address = t('addressForm.validation.addressRequired');
    if (!form.city.trim()) next.city = t('addressForm.validation.cityRequired');
    if (!form.country.trim()) next.country = t('addressForm.validation.countryRequired');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit(form);
  };

  const isInvalid = useMemo(
    () =>
      submitting ||
      !form.name.trim() ||
      !form.phone.trim() ||
      !phoneRegex.test(form.phone.trim()) ||
      !form.address.trim() ||
      !form.city.trim() ||
      !form.country.trim(),
    [form, submitting],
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

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.content, {backgroundColor: palette.background}]}
      showsVerticalScrollIndicator={false}>
      {/* Header Section */}
      <View style={styles.headerSection}>
      <Text style={[styles.title, {color: palette.text}]}>
          {mode === 'add'
            ? t('addressForm.title.add')
            : t('addressForm.title.edit')}
        </Text>
        <Text style={[styles.subtitle, {color: palette.textSecondary}]}>
          {mode === 'add'
            ? t('addressForm.subtitle.add')
            : t('addressForm.subtitle.edit')}
      </Text>
      </View>

      {/* Form Fields */}
      <View style={styles.formSection}>
        {/* Full Name */}
      <View style={styles.field}>
          <Text style={[styles.label, {color: palette.text}]}>
            {t('addressForm.fields.fullName')}
          </Text>
          <View style={inputStyle('name', !!errors.name)}>
            <Icon name="person" size={20} color={palette.textSecondary} style={iconStyle} />
        <TextInput
              style={[styles.input, {color: palette.text}]}
          value={form.name}
          onChangeText={text => handleChange('name', text)}
              onFocus={() => setFocusedField('name')}
              onBlur={() => setFocusedField(null)}
              placeholder={t('addressForm.placeholders.fullName')}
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

        {/* Phone Number */}
      <View style={styles.field}>
          <Text style={[styles.label, {color: palette.text}]}>
            {t('addressForm.fields.phoneNumber')}
          </Text>
          <View style={inputStyle('phone', !!errors.phone)}>
            <Icon name="phone" size={20} color={palette.textSecondary} style={iconStyle} />
        <TextInput
              ref={phoneInputRef}
              style={[styles.input, {color: palette.text}]}
          keyboardType="phone-pad"
          value={form.phone}
              onChangeText={handlePhoneChange}
              onFocus={() => setFocusedField('phone')}
              onBlur={() => setFocusedField(null)}
              placeholder={PHONE_COUNTRY_CODE + ' 50 123 4567'}
          placeholderTextColor={palette.textSecondary}
        />
          </View>
        {!!errors.phone && (
            <View style={styles.errorContainer}>
              <Icon name="error-outline" size={16} color={palette.error} />
          <Text style={[styles.error, {color: palette.error}]}>{errors.phone}</Text>
            </View>
        )}
      </View>

        {/* Address */}
      <View style={styles.field}>
        <Text style={[styles.label, {color: palette.text}]}>
          {t('addressForm.fields.address')}
        </Text>
          <View
            style={[
              inputStyle('address', !!errors.address),
              styles.multilineContainer,
            ]}>
            <Icon name="location-on" size={20} color={palette.textSecondary} style={iconStyle} />
        <TextInput
              style={[styles.input, styles.multilineInput, {color: palette.text}]}
          multiline
              numberOfLines={4}
          value={form.address}
          onChangeText={text => handleChange('address', text)}
              onFocus={() => setFocusedField('address')}
              onBlur={() => setFocusedField(null)}
              placeholder={t('addressForm.placeholders.address')}
          placeholderTextColor={palette.textSecondary}
              textAlignVertical="top"
        />
          </View>
        {!!errors.address && (
            <View style={styles.errorContainer}>
              <Icon name="error-outline" size={16} color={palette.error} />
          <Text style={[styles.error, {color: palette.error}]}>{errors.address}</Text>
            </View>
        )}
      </View>

        {/* City & Country Row */}
      <View style={styles.row}>
          {/* City */}
        <View style={[styles.field, styles.half]}>
          <Text style={[styles.label, {color: palette.text}]}>
            {t('addressForm.fields.city')}
          </Text>
            <CityPicker
            value={form.city}
              onSelect={city => handleChange('city', city)}
              error={errors.city}
              isRTL={isRTL}
              palette={palette}
          />
          {!!errors.city && (
              <View style={styles.errorContainer}>
                <Icon name="error-outline" size={16} color={palette.error} />
            <Text style={[styles.error, {color: palette.error}]}>{errors.city}</Text>
              </View>
          )}
        </View>

          {/* Country */}
        <View style={[styles.field, styles.half]}>
          <Text style={[styles.label, {color: palette.text}]}>
            {t('addressForm.fields.country')}
          </Text>
            <View style={inputStyle('country', !!errors.country)}>
              <Icon name="public" size={20} color={palette.textSecondary} style={iconStyle} />
          <TextInput
                style={[styles.input, {color: palette.text}]}
            value={form.country}
            onChangeText={text => handleChange('country', text)}
                onFocus={() => setFocusedField('country')}
                onBlur={() => setFocusedField(null)}
                placeholder={t('addressForm.placeholders.country')}
            placeholderTextColor={palette.textSecondary}
                editable={false}
          />
            </View>
          {!!errors.country && (
              <View style={styles.errorContainer}>
                <Icon name="error-outline" size={16} color={palette.error} />
            <Text style={[styles.error, {color: palette.error}]}>{errors.country}</Text>
              </View>
          )}
        </View>
      </View>

        {/* Set as Default Toggle */}
        <View style={[styles.switchRow, {flexDirection: isRTL ? 'row-reverse' : 'row'}]}>
          <View style={styles.switchContent}>
            <Icon name="star" size={20} color={palette.primary} style={styles.switchIcon} />
            <View>
              <Text style={[styles.switchLabel, {color: palette.text}]}>
                {t('addressForm.defaultToggle.label')}
              </Text>
              <Text style={[styles.switchSubtext, {color: palette.textSecondary}]}>
                {t('addressForm.defaultToggle.hint')}
              </Text>
        </View>
      </View>
        <Switch
          value={!!form.default_address}
          onValueChange={value =>
            setForm(prev => ({...prev, default_address: value ? 1 : 0}))
          }
            thumbColor={form.default_address ? palette.primary : palette.textSecondary}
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
          onPress={onCancel}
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
          disabled={isInvalid}
          activeOpacity={0.85}>
          {submitting ? (
            <ActivityIndicator color={palette.surface} size="small" />
          ) : (
            <>
              <Icon name="check-circle" size={20} color={palette.surface} />
              <Text style={[styles.buttonPrimaryText, {color: palette.surface}]}>
              {mode === 'add'
                ? t('addressForm.actions.save')
                : t('addressForm.actions.update')}
            </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    padding: 20,
  },
  headerSection: {
    marginBottom: 32,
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
  inputContent: {
    flex: 1,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    padding: 0,
  },
  inputText: {
    fontSize: 15,
    fontWeight: '500',
  },
  multilineContainer: {
    alignItems: 'flex-start',
    paddingVertical: 16,
    minHeight: 120,
  },
  multilineInput: {
    minHeight: 88,
    textAlignVertical: 'top',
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
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  half: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 12,
    backgroundColor: 'transparent',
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
  // Modal styles for city picker
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    shadowOffset: {width: 0, height: -4},
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  modalCloseButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
  cityList: {
    maxHeight: 400,
  },
  cityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  cityItemText: {
    fontSize: 15,
    fontWeight: '500',
  },
});
