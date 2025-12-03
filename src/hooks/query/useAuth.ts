import { authService, ForgotPasswordRequest, LoginRequest, PushTokenRequest, RefreshTokenRequest, ResetPasswordRequest, SignupRequest, VerifyCodeRequest } from '@/src/services/api/authService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

// Auth hooks
export const useLogin = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    onSuccess: (response) => {
      if (response.data.success) {
        // Invalidate and refetch user data
        queryClient.invalidateQueries({ queryKey: ['user'] });
      }
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Login failed';
      Toast.show({
        type: 'error',
        text1: 'Login Error',
        text2: errorMessage,
      });
    },
  });
};

export const useSignup = () => {
  return useMutation({
    mutationFn: (data: SignupRequest) => authService.signup(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Signup failed';
      Toast.show({
        type: 'error',
        text1: 'Signup Error',
        text2: errorMessage,
      });
    },
  });
};

export const useRefreshToken = () => {
  return useMutation({
    mutationFn: (data: RefreshTokenRequest) => authService.refreshToken(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Token refresh failed';
      Toast.show({
        type: 'error',
        text1: 'Token Error',
        text2: errorMessage,
      });
    },
  });
};

export const useForgotPassword = () => {
  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) => authService.forgotPassword(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to send reset instructions';
      Toast.show({
        type: 'error',
        text1: 'Password Reset Error',
        text2: errorMessage,
      });
    },
  });
};

export const useVerifyCode = () => {
  return useMutation({
    mutationFn: (data: VerifyCodeRequest) => authService.verifyCode(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Code verification failed';
      Toast.show({
        type: 'error',
        text1: 'Verification Error',
        text2: errorMessage,
      });
    },
  });
};

export const useResendCode = () => {
  return useMutation({
    mutationFn: (data: ForgotPasswordRequest) => authService.resendCode(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to resend code';
      Toast.show({
        type: 'error',
        text1: 'Resend Error',
        text2: errorMessage,
      });
    },
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: (data: ResetPasswordRequest) => authService.resetPassword(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Password reset failed';
      Toast.show({
        type: 'error',
        text1: 'Reset Error',
        text2: errorMessage,
      });
    },
  });
};

export const useSendPushToken = () => {
  return useMutation({
    mutationFn: (data: PushTokenRequest) => authService.sendPushToken(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to send push token';
      Toast.show({
        type: 'error',
        text1: 'Push Token Error',
        text2: errorMessage,
      });
    },
  });
};