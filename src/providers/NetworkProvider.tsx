import { NetInfoState } from '@react-native-community/netinfo';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { checkInternet, subscribeToNetworkStatus } from '@/src/core/network';

// Define types
interface NetworkContextType {
  isConnected: boolean;
  isInternetReachable: boolean | null;
  type: string | null;
  checkConnection: () => Promise<boolean>;
}

// Create context with default values
const NetworkContext = createContext<NetworkContextType>({
  isConnected: true,
  isInternetReachable: true,
  type: null,
  checkConnection: async () => true,
});

// Custom hook to use network context
export const useNetwork = (): NetworkContextType => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within a NetworkProvider');
  }
  return context;
};

// NetworkProvider component
export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [isInternetReachable, setIsInternetReachable] = useState<boolean | null>(true);
  const [type, setType] = useState<string | null>(null);

  // Function to manually check connection
  const checkConnection = useCallback(async (): Promise<boolean> => {
    const status = await checkInternet();
    return status;
  }, []);

  // Subscribe to network status changes
  useEffect(() => {
    const unsubscribe = subscribeToNetworkStatus((isConnected: boolean, state: NetInfoState) => {
      setIsConnected(isConnected);
      setIsInternetReachable(state.isInternetReachable);
      setType(state.type);
    });

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, []);

  const value = {
    isConnected,
    isInternetReachable,
    type,
    checkConnection,
  };

  return (
    <NetworkContext.Provider value={value}>
      {children}
    </NetworkContext.Provider>
  );
};