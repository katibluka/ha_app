# Network Management System

This is a complete, production-ready global error handling and network management system for Expo React Native applications.

## Features

1. **Real-time Network Monitoring** - Uses `@react-native-community/netinfo` to monitor network status
2. **NetworkProvider** - Context provider that exposes network status throughout the app
3. **OfflineBanner** - Automatically appears when the device has no internet access
4. **Manual Connectivity Checks** - `checkInternet()` helper function for manual checks
5. **React Query Integration** - Queries automatically pause when offline and refetch when online
6. **Global Error Toast Handler** - Cross-platform toast notifications (Android ToastAndroid, iOS Alert)
7. **Clean Architecture** - Well-organized files with clear separation of concerns

## File Structure

```
src/
├── core/
│   ├── network.ts          # Network utility functions and React Query integration
│   └── queryClient.ts      # React Query client configuration
├── providers/
│   └── NetworkProvider.tsx # Network context provider
├── components/
│   ├── OfflineBanner.tsx   # Offline notification banner
│   └── NetworkStatusDemo.tsx # Example component showing usage
```

## Usage

### 1. NetworkProvider Setup

The NetworkProvider is already integrated into `app/_layout.tsx` and wraps the entire application:

```tsx
<NetworkProvider>
  <App />
</NetworkProvider>
```

### 2. Using Network Status in Components

```tsx
import React from 'react';
import { useNetwork } from '../providers/NetworkProvider';

const MyComponent: React.FC = () => {
  const { isConnected, isInternetReachable, type, checkConnection } = useNetwork();
  
  // Use the network status in your component
  if (!isConnected) {
    return <Text>No internet connection</Text>;
  }
  
  return <Text>Connected to {type}</Text>;
};
```

### 3. Manual Connection Check

```tsx
import { checkInternet } from '../core/network';

const handleCheckConnection = async () => {
  const isConnected = await checkInternet();
  console.log('Connected:', isConnected);
};
```

### 4. Global Toast Notifications

```tsx
import { showErrorToast, showSuccessToast, showInfoToast } from '../core/network';

// Show error toast
showErrorToast('Something went wrong!');

// Show success toast
showSuccessToast('Operation completed successfully!');

// Show info toast
showInfoToast('This is an informational message');
```

## React Query Integration

The system automatically integrates with React Query:

- Queries will pause when offline (`networkMode: 'online'`)
- Queries will automatically refetch when the device comes back online
- Error handling is built-in with appropriate user notifications

## Implementation Details

### Network Monitoring

The system uses `@react-native-community/netinfo` to monitor network status in real-time. It tracks:

- Connection status (connected/disconnected)
- Internet reachability
- Connection type (wifi, cellular, etc.)

### React Query Configuration

The QueryClient is configured with:

- Automatic retries for failed queries
- Refetch on window focus and network reconnect
- Network-aware queries and mutations
- Enhanced error handling with user-friendly notifications

### OfflineBanner

The OfflineBanner component automatically appears at the top of the screen when there's no internet connection. It uses platform-appropriate styling and positioning.

### Toast Notifications

The system provides cross-platform toast notifications:

- Android: Uses `ToastAndroid` API
- iOS: Uses `Alert` API
- Three types: Error, Success, and Info

## Error Handling

The system provides comprehensive error handling:

1. Network errors show appropriate messages
2. Authentication errors prompt user to log in again
3. Server errors inform users of temporary issues
4. Generic errors show user-friendly messages

All errors are automatically caught and displayed to the user through the toast notification system.