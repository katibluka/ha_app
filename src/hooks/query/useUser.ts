import { UpdateProfileRequest, userService } from '@/src/services/api/userService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

// User hooks
export const useCurrentUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await userService.getCurrentUser();
      return response.data.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => userService.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to update profile';
      Toast.show({
        type: 'error',
        text1: 'Profile Error',
        text2: errorMessage,
      });
    },
  });
};

export const useDeleteUser = () => {
  return useMutation({
    mutationFn: () => userService.deleteUser(),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to delete account';
      Toast.show({
        type: 'error',
        text1: 'Account Error',
        text2: errorMessage,
      });
    },
  });
};