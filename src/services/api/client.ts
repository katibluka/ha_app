import { getValueFor } from '@/clientComponent/token';
import { API_BASE_URL, API_TIMEOUT } from '@/src/config/environment';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import * as SecureStore from 'expo-secure-store';
import Toast from 'react-native-toast-message';

// Define API response types
export interface ApiResponse<T> {
  token?: any;
  success?: boolean;
  error?: boolean;
  data?: T;
  message?: string;
  Information?: string;
  ErrorInformation?: string;
  SuccessInformation?: string;
}

// Create axios instance with default configuration

class ApiClient {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: API_TIMEOUT,
    });

    // Request interceptor to add auth token
    this.axiosInstance.interceptors.request.use(
      async (config) => {
        try {
          const tokenData = await getValueFor('thetoken');
          if (tokenData?.payload?.token) {
            config.headers.Authorization = `Bearer ${tokenData.payload.token}`;
          }
          return config;
        } catch (error) {
          console.error('Error getting token:', error);
          return config;
        }
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle common errors
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error) => {
        // Handle network errors
        if (!error.response) {
          Toast.show({
            type: 'error',
            text1: 'Network Error',
            text2: 'Please check your internet connection',
          });
          return Promise.reject(new Error('Network Error'));
        }

        // Handle unauthorized access
        if (error.response?.status === 401) {
          Toast.show({
            type: 'error',
            text1: 'Session Expired',
            text2: 'Please log in again',
          });
          
          // Implement logout logic
          await this.handleUnauthorizedAccess();
        }

        // Handle server errors
        if (error.response?.status >= 500) {
          Toast.show({
            type: 'error',
            text1: 'Server Error',
            text2: 'Something went wrong on our end. Please try again later.',
          });
        }

        return Promise.reject(error);
      }
    );
  }

  // Handle unauthorized access by clearing tokens and redirecting to login
  private async handleUnauthorizedAccess(): Promise<void> {
    try {
      // Clear secure store tokens
      await SecureStore.deleteItemAsync('thetoken');
      
      // Clear async storage
      await AsyncStorage.removeItem('isLoggedIn');
      
      // Note: In a real implementation, you would integrate with your 
      // authentication context to properly log out the user
      // For example, you might emit an event or call a global logout function
    } catch (logoutError) {
      console.error('Logout error:', logoutError);
    }
  }

  // Generic request method
  public async request<T>(config: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> {
    return this.axiosInstance.request<ApiResponse<T>>(config);
  }

  // Convenience methods
  public async get<T>(url: string, config?: AxiosRequestConfig) {
    return this.axiosInstance.get<ApiResponse<T>>(url, config);
  }

  public async post<T>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.axiosInstance.post<ApiResponse<T>>(url, data, config);
  }

  public async put<T>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.axiosInstance.put<ApiResponse<T>>(url, data, config);
  }

  public async delete<T>(url: string, config?: AxiosRequestConfig) {
    return this.axiosInstance.delete<ApiResponse<T>>(url, config);
  }
}

export default new ApiClient();