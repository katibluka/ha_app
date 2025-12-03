// Environment configuration
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000';

// Environment types
export type Environment = 'development' | 'staging' | 'production';

// Get current environment
export const getCurrentEnvironment = (): Environment => {
  const env = process.env.EXPO_PUBLIC_ENV as Environment || 'development';
  return ['development', 'staging', 'production'].includes(env) ? env : 'development';
};

// Get API timeout
export const API_TIMEOUT = 10000; // 10 seconds

// Feature flags
export const FEATURE_FLAGS = {
  ENABLE_PUSH_NOTIFICATIONS: true,
  ENABLE_BIOMETRIC_AUTH: true,
  ENABLE_OFFLINE_MODE: true,
};

// App constants
export const APP_CONSTANTS = {
  // Storage keys
  AUTH_TOKEN_KEY: 'thetoken',
  USER_DATA_KEY: 'userdata',
  CART_DATA_KEY: 'cartdata',
  
  // Pagination
  DEFAULT_PAGE_SIZE: 20,
  
  // Cache times
  QUERY_STALE_TIME: 1000 * 60 * 5, // 5 minutes
  QUERY_CACHE_TIME: 1000 * 60 * 30, // 30 minutes
  
  // Retry configuration
  API_RETRY_ATTEMPTS: 3,
  API_RETRY_DELAY: 1000,
};