import { CreateReviewRequest, reviewService, UpdateReviewRequest } from '@/src/services/api/reviewService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

// Review hooks
export const useReviewsByOrderId = (orderId: number) => {
  return useQuery({
    queryKey: ['reviews', 'order', orderId],
    queryFn: async () => {
      const response = await reviewService.getReviewsByOrderId(orderId);
      return response.data.data;
    },
    enabled: !!orderId,
  });
};

export const useCreateReview = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateReviewRequest) => reviewService.createReview(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to create review';
      Toast.show({
        type: 'error',
        text1: 'Review Error',
        text2: errorMessage,
      });
    },
  });
};

export const useUpdateReview = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateReviewRequest }) => 
      reviewService.updateReview(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to update review';
      Toast.show({
        type: 'error',
        text1: 'Review Error',
        text2: errorMessage,
      });
    },
  });
};

export const useDeleteReview = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => reviewService.deleteReview(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to delete review';
      Toast.show({
        type: 'error',
        text1: 'Review Error',
        text2: errorMessage,
      });
    },
  });
};