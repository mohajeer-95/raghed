import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Dimensions,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Toast from 'react-native-toast-message';
import {NavigationProp, RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import {MainStackParamList} from '../types';

type RouteProps = RouteProp<MainStackParamList, 'SelectLocation'>;

const {width, height} = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.003021;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

const DEFAULT_COORDS = {latitude: 31.9539, longitude: 35.9106}; // Amman fallback

const SelectLocationScreen: React.FC = () => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<RouteProps>();

  const mode = route.params?.mode ?? 'add';
  const editingAddress = route.params?.address;

  /**
   * IMPORTANT (Android crash debugging):
   * - Do NOT `require()` native modules on mount.
   * - If native linking / New Architecture compatibility is broken, the app can hard-crash as soon
   *   as the module is loaded.
   * We load them only when needed (user taps buttons), so the screen can open safely.
   */
  const [MapViewComp, setMapViewComp] = useState<any>(null);

  const loadMapsModule = useCallback(() => {
    try {
      const mod = require('react-native-maps');
      // NOTE: `setState(fn)` treats `fn` as an updater and CALLS it.
      // `react-native-maps` default export is a component (function/class),
      // so we must wrap it to store it as a value.
      const Comp = (mod?.default ?? mod?.MapView ?? mod) as any;
      setMapViewComp(() => Comp);
      return true;
    } catch (e) {
      console.warn('[SelectLocation] react-native-maps failed to load:', (e as any)?.message || e);
      Toast.show({type: 'error', text1: 'Map module failed to load'});
      return false;
    }
  }, []);

  const getGeolocationModule = useCallback(() => {
    try {
      const mod = require('react-native-geolocation-service');
      return (mod?.default ?? mod) as any;
    } catch (e) {
      console.warn(
        '[SelectLocation] react-native-geolocation-service failed to load:',
        (e as any)?.message || e,
      );
      return null;
    }
  }, []);

  const mapRef = useRef<any>(null);

  const initialLat =
    editingAddress?.latitude !== undefined && editingAddress?.latitude !== null
      ? Number(editingAddress.latitude)
      : DEFAULT_COORDS.latitude;
  const initialLng =
    editingAddress?.longitude !== undefined && editingAddress?.longitude !== null
      ? Number(editingAddress.longitude)
      : DEFAULT_COORDS.longitude;

  const [region, setRegion] = useState({
    latitude: initialLat,
    longitude: initialLng,
    latitudeDelta: LATITUDE_DELTA,
    longitudeDelta: LONGITUDE_DELTA,
  });

  const [markerCoordinate, setMarkerCoordinate] = useState({
    latitude: initialLat,
    longitude: initialLng,
  });

  const styles = useMemo(() => createStyles(theme), [theme]);

  const requestLocationPermission = useCallback(async () => {
    try {
      if (Platform.OS === 'ios') {
        const Geolocation = getGeolocationModule();
        if (!Geolocation) return false;
        const auth = await Geolocation.requestAuthorization('whenInUse');
        return auth === 'granted';
      }

      // Double-check permission before requesting (some OEMs can throw SecurityException if called too early)
      const alreadyGranted = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      if (alreadyGranted) return true;

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'We need your location to center the map.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn('[SelectLocation] Permission error:', err);
      return false;
    }
  }, [getGeolocationModule]);

  const getCurrentLocation = useCallback(() => {
    const Geolocation = getGeolocationModule();
    if (!Geolocation) {
      Toast.show({type: 'error', text1: 'Location module not available'});
      return;
    }

    Geolocation.getCurrentPosition(
      position => {
        const {latitude, longitude} = position.coords;
        const newRegion = {
          latitude,
          longitude,
          latitudeDelta: LATITUDE_DELTA,
          longitudeDelta: LONGITUDE_DELTA,
        };
        setRegion(newRegion);
        setMarkerCoordinate({latitude, longitude});
        mapRef.current?.animateToRegion(newRegion, 500);
      },
      error => {
        console.error('[SelectLocation] Location error:', error.code, error.message);
        Toast.show({
          type: 'error',
          text1: 'Location Error',
          text2: error.message || 'Unable to get current location',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
        // More stable on many Android devices; avoids some fused provider crashes.
        forceLocationManager: true,
      },
    );
  }, [getGeolocationModule]);

  useEffect(() => {
    // Auto-load map + center to current location when screen opens.
    const boot = async () => {
      const loaded = loadMapsModule();
      if (!loaded) return;

      const ok = await requestLocationPermission();
      if (ok) {
        getCurrentLocation();
      } else {
        Toast.show({type: 'error', text1: 'Location permission denied'});
      }
    };
    boot();
  }, [getCurrentLocation, loadMapsModule, requestLocationPermission]);

  const onRegionChangeComplete = useCallback((newRegion: any) => {
    setRegion(newRegion);
    setMarkerCoordinate({
      latitude: newRegion.latitude,
      longitude: newRegion.longitude,
    });
  }, []);

  const handleConfirm = () => {
    if (mode === 'edit' && editingAddress) {
      navigation.navigate('AddEditAddress', {
        mode: 'edit',
        address: editingAddress,
        locationData: markerCoordinate,
      });
      return;
    }

    navigation.navigate('AddEditAddress', {
      mode: 'add',
      locationData: markerCoordinate,
    });
  };

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: palette.background}]}>
      <View style={[styles.mapContainer, {backgroundColor: palette.background}]}>
        {!MapViewComp ? (
          <View style={styles.fallback}>
            <Text style={[styles.fallbackTitle, {color: palette.text}]}>
              Map is not ready
            </Text>
            <Text style={[styles.fallbackText, {color: palette.textSecondary}]}>
              Please try again.
            </Text>
            <TouchableOpacity
              style={[styles.fallbackBtn, {backgroundColor: palette.primary}]}
              onPress={() => navigation.goBack()}>
              <Text style={[styles.fallbackBtnText, {color: palette.surface}]}>Go Back</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <MapViewComp
            ref={mapRef}
            style={styles.map}
            initialRegion={region}
            onRegionChangeComplete={onRegionChangeComplete}
            showsUserLocation
            showsMyLocationButton={false}
          />
        )}

        {/* Center pin (same behavior as old code: user moves map under the pin) */}
        <View pointerEvents="none" style={styles.centerPin}>
          <View style={styles.pinOuter}>
            <View style={[styles.pinInner, {backgroundColor: palette.primary}]} />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.iconButton, styles.backButton, {backgroundColor: palette.surface}]}
          onPress={() => navigation.goBack()}>
          <Icon name={isRTL ? 'arrow-forward' : 'arrow-back'} size={22} color={palette.text} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.iconButton, styles.locationButton, {backgroundColor: palette.surface}]}
          onPress={async () => {
            if (!MapViewComp) {
              const loaded = loadMapsModule();
              if (!loaded) return;
            }
            const ok = await requestLocationPermission();
            if (ok) {
              getCurrentLocation();
            } else {
              Toast.show({type: 'error', text1: 'Location permission denied'});
            }
          }}>
          <Icon name="my-location" size={22} color={palette.primary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.bottomSheet, {backgroundColor: palette.surface, borderTopColor: palette.border}]}>
        <Text style={[styles.title, {color: palette.text}]}>Add new address</Text>
        <Text style={[styles.subtitle, {color: palette.textSecondary}]}>
          Move the map to place the pin on your location
        </Text>

        <TouchableOpacity
          style={[styles.confirmButton, {backgroundColor: palette.primary}]}
          activeOpacity={0.85}
          onPress={handleConfirm}>
          <Text style={[styles.confirmText, {color: palette.surface}]}>Confirm</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const createStyles = (theme: any) => {
  return StyleSheet.create({
    container: {flex: 1},
    mapContainer: {flex: 1},
    map: {flex: 1},
    fallback: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    fallbackTitle: {
      fontSize: 18,
      fontWeight: '800',
      marginBottom: 8,
      textAlign: 'center',
    },
    fallbackText: {
      fontSize: 13,
      fontWeight: '600',
      textAlign: 'center',
      marginBottom: 14,
    },
    fallbackBtn: {
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderRadius: 12,
    },
    fallbackBtnText: {
      fontSize: 14,
      fontWeight: '800',
    },
    centerPin: {
      position: 'absolute',
      left: '50%',
      top: '50%',
      marginLeft: -14,
      marginTop: -28,
      width: 28,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pinOuter: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: '#00000010',
      alignItems: 'center',
      justifyContent: 'center',
    },
    pinInner: {
      width: 12,
      height: 12,
      borderRadius: 6,
    },
    iconButton: {
      position: 'absolute',
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      shadowOffset: {width: 0, height: 6},
      shadowOpacity: 0.10,
      shadowRadius: 10,
      elevation: 4,
    },
    backButton: {
      top: 12,
      left: 12,
    },
    locationButton: {
      bottom: 18,
      right: 12,
    },
    bottomSheet: {
      paddingHorizontal: 18,
      paddingTop: 14,
      paddingBottom: 18,
      borderTopWidth: 1,
    },
    title: {
      fontSize: 18,
      fontWeight: '800',
    },
    subtitle: {
      marginTop: 6,
      fontSize: 13,
      fontWeight: '600',
    },
    confirmButton: {
      marginTop: 14,
      paddingVertical: 14,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
    },
    confirmText: {
      fontSize: 16,
      fontWeight: '800',
    },
  });
};

export default SelectLocationScreen;


