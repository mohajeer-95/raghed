import React from 'react';
import {StyleSheet, TouchableOpacity} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useNavigation, DrawerActions} from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useTranslation} from 'react-i18next';
import {BottomTabParamList} from '../types';
import MainScreen from '../screens/MainScreen';
import CategoriesListScreen from '../screens/CategoriesListScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import CartScreen from '../screens/CartScreen';
import ProfileScreen from '../screens/ProfileScreen';
import {useTheme} from '../context/ThemeContext';
import LuxuryTabBar from '../components/navigation/LuxuryTabBar';

const Tab = createBottomTabNavigator<BottomTabParamList>();

type DrawerIconProps = {
  color: string;
};

const DrawerIcon: React.FC<DrawerIconProps> = ({color}) => {
  const navigation = useNavigation();

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  return (
    <TouchableOpacity
      style={styles.drawerIcon}
      onPress={openDrawer}
      hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
      <Icon name="menu" size={28} color={color} />
    </TouchableOpacity>
  );
};

const BottomTabNavigator: React.FC = () => {
  const {theme} = useTheme();
  const {t} = useTranslation();
  const palette = theme.colors;

  return (
    <Tab.Navigator
      tabBar={props => <LuxuryTabBar {...props} />}
      screenOptions={{
        headerShown: true,
        headerStyle: {backgroundColor: palette.surface},
        headerTitleStyle: {color: palette.text, fontWeight: '700'},
        headerTintColor: palette.primary,
        headerShadowVisible: false,
        headerLeft: () => <DrawerIcon color={palette.primary} />,
        // Preserve state and scroll position when switching tabs
        unmountOnBlur: false,
        // Prevent re-mounting when switching tabs
        lazy: false,
        // Subtle cross-fade animation when switching tabs
        animationEnabled: true,
      }}>
      <Tab.Screen
        name="HomeTab"
        component={MainScreen}
        options={{
          title: t('navigation.home'),
          tabBarLabel: t('navigation.home'),
          headerShown: false,
          // Preserve scroll position
          freezeOnBlur: false,
        }}
      />
      <Tab.Screen
        name="CategoriesTab"
        component={CategoriesListScreen}
        options={{
          title: t('navigation.categories'),
          tabBarLabel: t('navigation.categories'),
          headerShown: false,
          freezeOnBlur: false,
        }}
      />
      <Tab.Screen
        name="FavoritesTab"
        component={FavoritesScreen}
        options={{
          title: t('navigation.favorites'),
          tabBarLabel: t('navigation.favorites'),
          headerShown: false,
          freezeOnBlur: false,
        }}
      />
      <Tab.Screen
        name="CartTab"
        component={CartScreen}
        options={{
          title: t('navigation.cart'),
          tabBarLabel: t('navigation.cart'),
          headerShown: false,
          freezeOnBlur: false,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          title: t('navigation.profile'),
          tabBarLabel: t('navigation.profile'),
          headerShown: false,
          freezeOnBlur: false,
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  drawerIcon: {
    marginLeft: 16,
    padding: 4,
  },
});

export default BottomTabNavigator;

