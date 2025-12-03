import { QueryClient } from '@tanstack/react-query';
import { showErrorToast } from './network';

// Error handling functions
const handleQueryError = (error: Error) => {
  // Error logging removed for production
  
  // Categorize errors for better user experience
  if (error.message.includes('Network') || error.message.includes('fetch')) {
    showErrorToast('Network connection error. Please check your internet connection and try again.');
  } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
    showErrorToast('Session expired. Please log in again.');
  } else if (error.message.includes('403')) {
    showErrorToast('Access denied. You do not have permission to perform this action.');
  } else {
    showErrorToast(error.message || 'An unexpected error occurred. Please try again.');
  }
};

// Create query cache with error handling
const createQueryCacheWithErrorHandling = () => {
  return {
    onError: (error: Error) => {
      handleQueryError(error);
    },
    onSuccess: (data: unknown) => {
      // Optional: Log successful queries for debugging
      // console.log('Query Success:', data);
    }
  };
};

// Create mutation cache with error handling
const createMutationCacheWithErrorHandling = () => {
  return {
    onError: (error: Error, variables: unknown, context: unknown) => {
      handleQueryError(error);
    },
    onSuccess: (data: unknown) => {
      // Optional: Log successful mutations for debugging
      // console.log('Mutation Success:', data);
    }
  };
};

// Enhanced QueryClient with better error handling and defaults
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2, // More retries for better resilience
      refetchOnWindowFocus: true, // Enable refetch on focus for fresh data
      refetchOnReconnect: true, // Refetch on network reconnect
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
      staleTime: 1000 * 60 * 5, // 5 minutes
      networkMode: 'online', // Only fetch when online
    },
    mutations: {
      retry: 2, // Retry mutations for better reliability
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000), // Exponential backoff
      networkMode: 'online', // Only mutate when online
    },
  },
});

export default queryClient;