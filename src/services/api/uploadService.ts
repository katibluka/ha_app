import apiClient, { ApiResponse } from './client';

// Upload-related types
export interface UploadResult {
  fileName: string;
  success: boolean;
  url?: string;
  error?: string;
}

export interface SingleUploadResponse {
  success: boolean;
  message: string;
  data: {
    url: string;
    fileName: string;
  };
}

export interface MultipleUploadResponse {
  success: boolean;
  message: string;
  data: UploadResult[];
}

// Upload service functions
export const uploadService = {
  // Upload a single image
  uploadImage: async (data: FormData) => {
    return apiClient.post<ApiResponse<SingleUploadResponse>>('/api/upload/image', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Upload multiple images
  uploadMultipleImages: async (data: FormData) => {
    return apiClient.post<ApiResponse<MultipleUploadResponse>>('/api/upload/images', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  }
};