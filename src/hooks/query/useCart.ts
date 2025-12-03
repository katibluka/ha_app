import { AddToCartRequest, cartService, NewOrderRequest, SyncCartRequest } from '@/src/services/api/cartService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

// Cart hooks
export const useCartItems = () => {
  return useQuery({
    queryKey: ['cartItems'],
    queryFn: async () => {
      const response = await cartService.getCartItems();
      return response.data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};

export const useAddToCart = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: AddToCartRequest) => cartService.addToCart(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to add item to cart';
      Toast.show({
        type: 'error',
        text1: 'Cart Error',
        text2: errorMessage,
      });
    },
  });
};

export const useUpdateCartAmount = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, amount }: { id: number; amount: number }) => 
      cartService.updateCartAmount(id, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to update cart item';
      Toast.show({
        type: 'error',
        text1: 'Cart Error',
        text2: errorMessage,
      });
    },
  });
};

export const useRemoveFromCart = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => cartService.removeFromCart(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to remove item from cart';
      Toast.show({
        type: 'error',
        text1: 'Cart Error',
        text2: errorMessage,
      });
    },
  });
};

export const useClearCart = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => cartService.clearCart(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to clear cart';
      Toast.show({
        type: 'error',
        text1: 'Cart Error',
        text2: errorMessage,
      });
    },
  });
};

export const useSyncCartAfterLogin = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: SyncCartRequest) => cartService.syncCartAfterLogin(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to sync cart';
      Toast.show({
        type: 'error',
        text1: 'Cart Error',
        text2: errorMessage,
      });
    },
  });
};

export const useAddNewOrder = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: NewOrderRequest) => cartService.addNewOrder(data),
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

export const useAddAmount = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: { productid: number; amount: number; token: string }) => 
      cartService.addAmount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to add amount';
      Toast.show({
        type: 'error',
        text1: 'Cart Error',
        text2: errorMessage,
      });
    },
  });
};

export const useMinusAmount = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: { productid: number; amount: number; token: string }) => 
      cartService.minusAmount(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to reduce amount';
      Toast.show({
        type: 'error',
        text1: 'Cart Error',
        text2: errorMessage,
      });
    },
  });
};

export const useDeleteCartItem = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: { productid: number }) => cartService.deleteCartItem(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cartItems'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to delete cart item';
      Toast.show({
        type: 'error',
        text1: 'Cart Error',
        text2: errorMessage,
      });
    },
  });
};