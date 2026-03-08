import React, {useEffect, useRef, useState} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {CommonActions, useNavigation} from '@react-navigation/native';
import {InteractionManager, Platform} from 'react-native';
import {RootStackParamList} from '../types';
import AuthNavigator from './AuthNavigator';
import DrawerNavigator from './DrawerNavigator';
import {useAuth} from '../context/AuthContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

// Global ref to access navigation from App.tsx
let globalNavigationRef: any = null;

export const setGlobalNavigationRef = (ref: any) => {
  globalNavigationRef = ref;
};

// Safe delay for navigation reset on iOS Fabric
const NAV_RESET_DELAY = Platform.select({
  ios: 2000,
  android: 100,
  default: 100,
});

/**
 * MainNavigator - Handles root-level navigation between Auth and Main stacks.
 */
const MainNavigator: React.FC = () => {
  const {isAuthenticated} = useAuth();
  const navigation = useNavigation();
  const lastAuthStateRef = useRef<boolean | null>(null);
  const resetTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const interactionRef = useRef<ReturnType<typeof InteractionManager.runAfterInteractions> | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Mark as ready after initial render
  useEffect(() => {
    const timer = setTimeout(() => setIsReady(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Handle auth state changes with safe navigation reset
  useEffect(() => {
    // Skip if not ready or same state
    if (!isReady) return;
    if (lastAuthStateRef.current === isAuthenticated) return;
    
    // First render - just record state, don't navigate
    if (lastAuthStateRef.current === null) {
      lastAuthStateRef.current = isAuthenticated;
      return;
    }

    console.log('[MainNavigator] Auth changed from', lastAuthStateRef.current, 'to', isAuthenticated);
    lastAuthStateRef.current = isAuthenticated;

    // Clear any pending reset
    if (resetTimeoutRef.current) {
      clearTimeout(resetTimeoutRef.current);
      resetTimeoutRef.current = null;
    }
    if (interactionRef.current) {
      interactionRef.current.cancel();
      interactionRef.current = null;
    }

    // Wait for all animations to complete, then reset navigation
    interactionRef.current = InteractionManager.runAfterInteractions(() => {
      resetTimeoutRef.current = setTimeout(() => {
        console.log('[MainNavigator] Executing navigation reset to:', isAuthenticated ? 'Main' : 'Auth');
        
        if (globalNavigationRef?.dispatch) {
          globalNavigationRef.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{name: isAuthenticated ? 'Main' : 'Auth'}],
            })
          );
        }
        
        resetTimeoutRef.current = null;
        interactionRef.current = null;
      }, NAV_RESET_DELAY);
    });

    // Cleanup
    return () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current);
        resetTimeoutRef.current = null;
      }
      if (interactionRef.current) {
        interactionRef.current.cancel();
        interactionRef.current = null;
      }
    };
  }, [isAuthenticated, isReady, navigation]);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}
      initialRouteName={isAuthenticated ? 'Main' : 'Auth'}>
      <Stack.Screen name="Auth" component={AuthNavigator} />
      <Stack.Screen name="Main" component={DrawerNavigator} />
    </Stack.Navigator>
  );
};

export default MainNavigator;
