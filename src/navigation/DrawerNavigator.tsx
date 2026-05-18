import React, {useMemo} from 'react';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {I18nManager} from 'react-native';
import {MainStackParamList} from '../types';
import BottomTabNavigator from './BottomTabNavigator';
import NotificationsScreen from '../screens/NotificationsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CustomDrawerContent from './CustomDrawerContent';
import SearchScreen from '../screens/SearchScreen';
import ProductDetailsScreen from '../screens/ProductDetailsScreen';
import ReviewsScreen from '../screens/ReviewsScreen';
import AddReviewScreen from '../screens/AddReviewScreen';
import CategoriesListScreen from '../screens/CategoriesListScreen';
import AllProductsScreen from '../screens/AllProductsScreen';
import AboutMeScreen from '../screens/AboutMeScreen';
import MyAddressScreen from '../screens/MyAddressScreen';
import MyOrdersScreen from '../screens/MyOrdersScreen';
import CreditCardsScreen from '../screens/CreditCardsScreen';
import TransactionsScreen from '../screens/TransactionsScreen';
import AddEditAddressScreen from '../screens/AddEditAddressScreen';
import SelectLocationScreen from '../screens/SelectLocationScreen';
import AddEditCreditCardScreen from '../screens/AddEditCreditCardScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import FinalReviewScreen from '../screens/FinalReviewScreen';
import TrackOrderScreen from '../screens/TrackOrderScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import TermsConditionsScreen from '../screens/TermsConditionsScreen';
import {useTheme} from '../context/ThemeContext';
import {useLanguage} from '../context/LanguageContext';
import colors from '../theme/colors';

const Drawer = createDrawerNavigator<MainStackParamList>();

const DrawerNavigator: React.FC = () => {
  const {theme} = useTheme();
  const {isRTL} = useLanguage();
  const palette = theme.colors;
  const overlayColor = theme.name === 'dark' ? colors.overlayDark : colors.overlayLight;

  // Determine drawer position based on RTL
  const drawerPosition = useMemo(() => {
    return isRTL ? 'right' : 'left';
  }, [isRTL]);

  const screenOptions = useMemo(
    () => ({
      headerShown: true,
      headerStyle: {backgroundColor: palette.surface},
      headerTitleStyle: {color: palette.text, fontWeight: '700'},
      headerTintColor: palette.primary,
      headerShadowVisible: false,
      drawerType: 'front' as const,
      drawerPosition: drawerPosition as 'left' | 'right',
      overlayColor,
      drawerStyle: {
        width: 300,
        backgroundColor: palette.surface,
      },
      sceneContainerStyle: {backgroundColor: palette.background},
      drawerActiveTintColor: palette.primary,
      drawerInactiveTintColor: palette.textSecondary,
      drawerLabelStyle: {fontWeight: '600'},
      drawerHideStatusBarOnOpen: false,
      swipeEnabled: true,
      swipeEdgeWidth: 50,
      // Smooth transitions: fade + slide, 250ms
      animation: 'slide_from_right',
      animationDuration: 250,
      // Preserve state when navigating
      freezeOnBlur: false,
      // Prevent unnecessary re-mounts
      unmountOnBlur: false,
    }),
    [palette, overlayColor, drawerPosition],
  );

  return (
    <Drawer.Navigator
      screenOptions={screenOptions}
      drawerContent={props => <CustomDrawerContent {...props} />}>
      <Drawer.Screen
        name="Home"
        component={BottomTabNavigator}
        options={{
          title: 'Home',
          drawerLabel: 'Home',
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          title: 'Notifications',
          drawerLabel: 'Notifications',
        }}
      />
      <Drawer.Screen
        name="Search"
        component={SearchScreen}
        options={{
          headerShown: false,
          drawerItemStyle: {display: 'none'},
        }}
      />
      <Drawer.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
        options={{
          headerShown: false,
          drawerItemStyle: {display: 'none'},
        }}
      />
      <Drawer.Screen
        name="Reviews"
        component={ReviewsScreen}
        options={{
          title: 'Reviews',
          drawerItemStyle: {display: 'none'},
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="AddReview"
        component={AddReviewScreen}
        options={{
          title: 'Add Review',
          drawerItemStyle: {display: 'none'},
        }}
      />
      <Drawer.Screen
        name="CategoriesList"
        component={CategoriesListScreen}
        options={{
          headerShown: false,
          drawerItemStyle: {display: 'none'},
        }}
      />
      <Drawer.Screen
        name="AllProducts"
        component={AllProductsScreen}
        options={{
          headerShown: false,
          drawerItemStyle: {display: 'none'},
        }}
      />
      <Drawer.Screen
        name="AboutMe"
        component={AboutMeScreen}
        options={{
          title: 'About Me',
          drawerLabel: 'About Me',
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="MyAddress"
        component={MyAddressScreen}
        options={{
          title: 'My Addresses',
          drawerLabel: 'My Addresses',
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="AddEditAddress"
        component={AddEditAddressScreen}
        options={{
          title: 'Add/Edit Address',
          drawerItemStyle: {display: 'none'},
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="SelectLocation"
        component={SelectLocationScreen}
        options={{
          title: 'Select Location',
          drawerItemStyle: {display: 'none'},
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="MyOrders"
        component={MyOrdersScreen}
        options={{
          title: 'My Orders',
          drawerLabel: 'My Orders',
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="CreditCards"
        component={CreditCardsScreen}
        options={{
          title: 'Credit Cards',
          drawerLabel: 'Credit Cards',
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="AddEditCreditCard"
        component={AddEditCreditCardScreen}
        options={{
          title: 'Add/Edit Credit Card',
          drawerItemStyle: {display: 'none'},
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{
          title: 'Transactions',
          drawerLabel: 'Transactions',
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{
          title: 'Checkout',
          drawerItemStyle: {display: 'none'},
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="FinalReview"
        component={FinalReviewScreen}
        options={{
          title: 'Final Review',
          drawerItemStyle: {display: 'none'},
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="TrackOrder"
        component={TrackOrderScreen}
        options={{
          title: 'Track Order',
          headerShown: false,
          drawerItemStyle: {display: 'none'},
        }}
      />
      <Drawer.Screen
        name="PrivacyPolicyScreen"
        component={PrivacyPolicyScreen}
        options={{
          title: 'Privacy Policy',
          drawerItemStyle: {display: 'none'},
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="TermsConditionsScreen"
        component={TermsConditionsScreen}
        options={{
          title: 'Terms & Conditions',
          drawerItemStyle: {display: 'none'},
          headerShown: false,
        }}
      />

    </Drawer.Navigator>
  );
};

export default DrawerNavigator;
