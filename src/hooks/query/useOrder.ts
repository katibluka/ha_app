import { ConfirmOrderRequest, orderService } from '@/src/services/api/orderService';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

// Order hooks
export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => orderService.createOrder(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to create order';
      Toast.show({
        type: 'error',
        text1: 'Order Error',
        text2: errorMessage,
      });
    },
  });
};

export const useConfirmOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: ConfirmOrderRequest) => orderService.confirmOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to confirm order';
      Toast.show({
        type: 'error',
        text1: 'Order Error',
        text2: errorMessage,
      });
    },
  });
};