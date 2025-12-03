import apiClient, { ApiResponse } from './client';

// Auth-related types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success?: string;
  error?: string;
  token?: string;
}

export interface SignupRequest {
  firstname: string;
  secendname: string;
  email: string;
  password: string;
  role: string;
}

export interface SignupResponse {
  error?: string;
  success?: string;
}

export interface ForgotPasswordRequest {
  identifier: string;
  verificationType: 'email' | 'phone';
}

export interface VerifyCodeRequest {
  identifier: string;
  code: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface PushTokenRequest {
  pushtoken: string;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface RefreshTokenResponse {
  error?: string;
  token?: string;
  refreshToken?: string;
}

// Auth service functions
export const authService = {
  // Login
  login: async (data: LoginRequest) => {
    return apiClient.post<ApiResponse<LoginResponse>>('/api/auth/Login', data);
  },

  // Signup
  signup: async (data: SignupRequest) => {
    return apiClient.post<ApiResponse<SignupResponse>>('/api/auth/Sing', data);
  },

  // Refresh token
  refreshToken: async (data: RefreshTokenRequest) => {
    return apiClient.post<ApiResponse<RefreshTokenResponse>>('/api/auth/refresh-token', data);
  },

  // Forgot password
  forgotPassword: async (data: ForgotPasswordRequest) => {
    return apiClient.post<ApiResponse<{ success: boolean; message: string }>>('/api/auth/forgot-password', data);
  },

  // Verify code
  verifyCode: async (data: VerifyCodeRequest) => {
    return apiClient.post<ApiResponse<{ success: boolean; token: string; message: string }>>('/api/auth/verify-code', data);
  },

  // Resend code
  resendCode: async (data: ForgotPasswordRequest) => {
    return apiClient.post<ApiResponse<{ success: boolean; message: string }>>('/api/auth/resend-code', data);
  },

  // Reset password
  resetPassword: async (data: ResetPasswordRequest) => {
    return apiClient.post<ApiResponse<{ success: boolean; message: string }>>('/api/auth/reset-password', data);
  },

  // Send push token
  sendPushToken: async (data: PushTokenRequest) => {
    return apiClient.post<ApiResponse<any>>('/api/auth/GetPushToken', data);
  }
};