import { uploadService } from '@/src/services/api/uploadService';
import { useMutation } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

// Upload hooks
export const useUploadImage = () => {
  return useMutation({
    mutationFn: (data: FormData) => uploadService.uploadImage(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to upload image';
      Toast.show({
        type: 'error',
        text1: 'Upload Error',
        text2: errorMessage,
      });
    },
  });
};

export const useUploadMultipleImages = () => {
  return useMutation({
    mutationFn: (data: FormData) => uploadService.uploadMultipleImages(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to upload images';
      Toast.show({
        type: 'error',
        text1: 'Upload Error',
        text2: errorMessage,
      });
    },
  });
};