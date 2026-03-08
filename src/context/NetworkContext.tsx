import React, {createContext, useContext, useEffect, useState, useCallback} from 'react';
import NetInfo, {NetInfoState} from '@react-native-community/netinfo';
import {AppState, AppStateStatus} from 'react-native';

interface NetworkContextType {
  isConnected: boolean;
  isInternetReachable: boolean;
  isChecking: boolean;
  checkConnection: () => Promise<void>;
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

interface NetworkProviderProps {
  children: React.ReactNode;
}

/**
 * NetworkContext Provider
 * 
 * Manages network connectivity state for the entire app.
 * - Checks connection on mount
 * - Listens for connectivity changes
 * - Handles app state changes (background/foreground)
 * - Provides connection checking utilities
 */
export const NetworkProvider: React.FC<NetworkProviderProps> = ({children}) => {
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isInternetReachable, setIsInternetReachable] = useState<boolean>(true);
  const [isChecking, setIsChecking] = useState<boolean>(true);

  /**
   * Check network connection status
   * Performs an actual connectivity check
   */
  const checkConnection = useCallback(async () => {
    setIsChecking(true);
    try {
      const state: NetInfoState = await NetInfo.fetch();
      const connected = state.isConnected ?? false;
      const internetReachable = state.isInternetReachable ?? false;
      
      setIsConnected(connected);
      setIsInternetReachable(internetReachable);
    } catch (error) {
      console.error('[NetworkContext] Error checking connection:', error);
      // On error, assume no connection for safety
      setIsConnected(false);
      setIsInternetReachable(false);
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    // Initial connection check
    checkConnection();

    // Subscribe to network state changes
    const unsubscribe = NetInfo.addEventListener(state => {
      const connected = state.isConnected ?? false;
      const internetReachable = state.isInternetReachable ?? false;
      
      setIsConnected(connected);
      setIsInternetReachable(internetReachable);
    });

    // Handle app state changes (background/foreground)
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        // Re-check connection when app comes to foreground
        checkConnection();
      }
    };

    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange);

    // Cleanup subscriptions
    return () => {
      unsubscribe();
      appStateSubscription.remove();
    };
  }, [checkConnection]);

  const value: NetworkContextType = {
    isConnected,
    isInternetReachable,
    isChecking,
    checkConnection,
  };

  return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
};

/**
 * Hook to access network context
 * @throws Error if used outside NetworkProvider
 */
export const useNetwork = (): NetworkContextType => {
  const context = useContext(NetworkContext);
  if (context === undefined) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
};
