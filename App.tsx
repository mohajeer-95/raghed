/**
 * Wikidenia App
 * @format
 */

import React, {useEffect, useRef, useState, useCallback} from 'react';
import {Platform, StatusBar, StyleSheet, View} from 'react-native';
import {NavigationContainer, NavigationContainerRef} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {AuthProvider, useAuth} from './src/context/AuthContext';
import {NetworkProvider, useNetwork} from './src/context/NetworkContext';
import {toastConfig} from './src/components/ToastConfig';
import MainNavigator, {setGlobalNavigationRef} from './src/navigation/MainNavigator';
import LoadingComponent from './src/components/LoadingComponent';
import NoInternetScreen from './src/screens/NoInternetScreen';
import {RootStackParamList} from './src/types';
import SplashScreen from './src/screens/SplashScreen';
import {ThemeProvider, useTheme} from './src/context/ThemeContext';
import {LanguageProvider, useLanguage} from './src/context/LanguageContext';
import {CurrencyProvider} from './src/context/CurrencyContext';
import {NotificationProvider, setNotificationNavigationRef} from './src/context/NotificationContext';
import {CartProvider} from './src/context/CartContext';
import {googleAuthService} from './src/services/googleAuth';
import {GOOGLE_WEB_CLIENT_ID} from './src/config/google';

function AppContent() {
  const {theme} = useTheme();
  const {isAuthenticated, loading} = useAuth();
  const {isRTL, isLoading: isLanguageLoading} = useLanguage();
  const {isInternetReachable, isChecking} = useNetwork();
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  // Show splash screen first
  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  // Check internet connection
  if (!isChecking && !isInternetReachable) {
    return <NoInternetScreen />;
  }

  // Show loading while checking connection or other loading states
  if (isChecking || loading || isLanguageLoading) {
    return (
      <LoadingComponent
        message="Loading..."
        showIcon={false}
      />
    );
  }

  // Single NavigationContainer - NO key change
  // MainNavigator handles auth-based routing internally
  return (
    <View style={[styles.appContainer, {backgroundColor: theme.colors.background}]}>
      <NavigationContainer
        ref={navigationRef}
        onReady={() => {
          if (navigationRef.current) {
            setNotificationNavigationRef(navigationRef.current);
            setGlobalNavigationRef(navigationRef.current);
          }
        }}>
        <StatusBar
          barStyle={theme.colors.statusBar.style}
          backgroundColor={theme.colors.statusBar.background}
        />
        <MainNavigator />
      </NavigationContainer>
    </View>
  );
}

function App() {
  const queryClientRef = React.useRef<QueryClient>();

  if (!queryClientRef.current) {
    queryClientRef.current = new QueryClient();
  }

  useEffect(() => {
    googleAuthService.configure(GOOGLE_WEB_CLIENT_ID);
  }, []);

  return (
    <QueryClientProvider client={queryClientRef.current}>
      <SafeAreaProvider>
        <ThemeProvider>
          <LanguageProvider>
            <CurrencyProvider>
              <AuthProvider>
                <NetworkProvider>
                  <NotificationProvider>
                    <CartProvider>
                      <AppContent />
                      <Toast config={toastConfig} />
                    </CartProvider>
                  </NotificationProvider>
                </NetworkProvider>
              </AuthProvider>
            </CurrencyProvider>
          </LanguageProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
  },
});

export default App;
