import React, {useState} from 'react';
import {StyleSheet, View, Text, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NavigationProp, RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useQueryClient} from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../context/ThemeContext';
import {AddressForm, AddressPayload} from '../components/address/AddressForm';
import {MainStackParamList} from '../types';
import {addressService} from '../services/address';
import {useNavigationGuard} from '../utils/navigationGuard';

type RouteProps = RouteProp<MainStackParamList, 'AddEditAddress'>;

const AddEditAddressScreen: React.FC = () => {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const palette = theme.colors;
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<RouteProps>();
  const queryClient = useQueryClient();
  const {isNavigating, handleNavigation} = useNavigationGuard();

  const mode = route.params?.mode ?? 'add';
  const initialAddress = route.params?.address;
  const locationData = route.params?.locationData;

  const mergedInitialAddress = React.useMemo(() => {
    if (!locationData) return initialAddress;
    return {
      ...(initialAddress || {}),
      latitude: locationData.latitude,
      longitude: locationData.longitude,
    };
  }, [initialAddress, locationData]);

  const [submitting, setSubmitting] = useState(false);

  const handleBack = () => navigation.goBack();

  const handleSubmit = async (payload: AddressPayload) => {
    // Prevent double taps
    if (submitting || isNavigating) {
      return;
    }

    console.log('payload in add edit address screen', payload);
    setSubmitting(true);
    try {
      const body = {
        name: payload.name,
        phone: payload.phone,
        address: payload.address,
        city: payload.city,
        country: payload.country,
        latitude:
          payload.latitude !== undefined && payload.latitude !== null
            ? Number(payload.latitude)
            : 31.9539,
        longitude:
          payload.longitude !== undefined && payload.longitude !== null
            ? Number(payload.longitude)
            : 35.9106,
        default_address: Number(payload.default_address ?? 0),
      };

      if (mode === 'edit' && !payload.id) {
        throw new Error('Missing address id for update');
      }

      const result =
        mode === 'add'
          ? await addressService.create(body)
          : await addressService.update(payload.id as string, body);

      // Invalidate all address queries to refresh everywhere
      queryClient.invalidateQueries({queryKey: ['addresses']});

      handleNavigation(() => {
        navigation.navigate('MyAddress', {updatedAddress: result, mode});
      });

      Toast.show({
        type: 'success',
        text1:
          mode === 'add'
            ? t('addressForm.toast.added')
            : t('addressForm.toast.updated'),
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
        text1: t('addressForm.toast.saveFailed'),
        text2: String(message),
      });
    } finally {
      setSubmitting(false);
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
            ? t('addressForm.screenTitle.add')
            : t('addressForm.screenTitle.edit')}
        </Text>
        <View style={styles.placeholder} />
      </View>

      <AddressForm
        initialValues={mergedInitialAddress}
        mode={mode}
        submitting={submitting}
        onSubmit={handleSubmit}
        onCancel={handleBack}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {padding: 4},
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {width: 24},
});

export default AddEditAddressScreen;
