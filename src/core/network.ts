import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import { onlineManager } from '@tanstack/react-query';
import { Alert, Platform, ToastAndroid } from 'react-native';

/**
 * Network utility functions for Expo React Native applications
 * Provides real-time network monitoring and connectivity checks
 */

// Global network state
let isOnline = true;
let networkListeners: Array<(isConnected: boolean, state: NetInfoState) => void> = [];

/**
 * Check current internet connectivity
 * @returns {Promise<boolean>} - True if connected, false otherwise
 */
export async function checkInternet(): Promise<boolean> {
  try {
    const state = await NetInfo.fetch();
    const isConnected = state.isConnected && (state.isInternetReachable === true || state.isInternetReachable === null);
    return !!isConnected;
  } catch (error) {
    // Error logging removed for production
    return false;
  }
}

/**
 * Subscribe to network status changes
 * @param {function} callback - Function to call when network status changes
 * @returns {function} - Unsubscribe function
 */
export function subscribeToNetworkStatus(callback: (isConnected: boolean, state: NetInfoState) => void) {
  const listener = NetInfo.addEventListener(state => {
    const isConnected = !!(state.isConnected && (state.isInternetReachable === true || state.isInternetReachable === null));
    isOnline = isConnected;
    
    // Notify React Query about network status
    onlineManager.setOnline(isConnected);
    
    // Notify all listeners
    networkListeners.forEach(listener => {
      try {
        listener(isConnected, state);
      } catch (error) {
        // Error logging removed for production
      }
    });
    
    // Call the provided callback
    callback(isConnected, state);
  });
  
  // Add to our list of listeners
  networkListeners.push(callback);
  
  // Return unsubscribe function
  return () => {
    listener();
    networkListeners = networkListeners.filter(l => l !== callback);
  };
}

/**
 * Get current network status
 * @returns {boolean} - Current online status
 */
export function getNetworkStatus(): boolean {
  return isOnline;
}

/**
 * Global error toast handler
 * Uses ToastAndroid on Android and Alert on iOS
 * @param {string} message - Message to display
 * @param {string} [type='default'] - Type of toast (Android only)
 */
export function showErrorToast(message: string, type = 'default') {
  if (Platform.OS === 'android') {
    // Use ToastAndroid on Android
    let toastType;
    switch (type.toUpperCase()) {
      case 'SHORT':
        toastType = ToastAndroid.SHORT;
        break;
      case 'LONG':
        toastType = ToastAndroid.LONG;
        break;
      default:
        toastType = ToastAndroid.SHORT;
    }
    ToastAndroid.show(message, toastType);
  } else {
    // Use Alert on iOS
    Alert.alert('Error', message, [{ text: 'OK' }]);
  }
}

/**
 * Global success toast handler
 * Uses ToastAndroid on Android and Alert on iOS
 * @param {string} message - Message to display
 */
export function showSuccessToast(message: string) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Success', message, [{ text: 'OK' }]);
  }
}

/**
 * Global info toast handler
 * Uses ToastAndroid on Android and Alert on iOS
 * @param {string} message - Message to display
 */
export function showInfoToast(message: string) {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert('Info', message, [{ text: 'OK' }]);
  }
}

// Initialize network status
checkInternet().then(status => {
  isOnline = status;
  // Set initial online status for React Query
  onlineManager.setOnline(status);
});

// Set up React Query online manager
onlineManager.setEventListener(setOnline => {
  return subscribeToNetworkStatus((isConnected) => {
    setOnline(isConnected);
  });
});

export default {
  checkInternet,
  subscribeToNetworkStatus,
  getNetworkStatus,
  showErrorToast,
  showSuccessToast,
  showInfoToast
};