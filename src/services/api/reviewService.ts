import apiClient, { ApiResponse } from './client';

// Review-related types
export interface Review {
  id: number;
  userid: number;
  orderid: number;
  rating: number;
  comment?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateReviewRequest {
  orderId: number;
  rating: number;
  comment?: string;
}

export interface UpdateReviewRequest {
  rating?: number;
  comment?: string;
}

export interface ReviewResponse {
  success: boolean;
  message: string;
  data?: Review;
}

export interface ReviewsResponse {
  success: boolean;
  message: string;
  data?: Review[];
}

// Review service functions
export const reviewService = {
  // Create review
  createReview: async (data: CreateReviewRequest) => {
    return apiClient.post<ApiResponse<ReviewResponse>>('/api/reviews/', data);
  },

  // Get reviews by order ID
  getReviewsByOrderId: async (orderId: number) => {
    return apiClient.get<ApiResponse<ReviewsResponse>>(`/api/reviews/order/${orderId}`);
  },

  // Update review
  updateReview: async (id: number, data: UpdateReviewRequest) => {
    return apiClient.put<ApiResponse<ReviewResponse>>(`/api/reviews/${id}`, data);
  },

  // Delete review
  deleteReview: async (id: number) => {
    return apiClient.delete<ApiResponse<ReviewResponse>>(`/api/reviews/${id}`);
  }
};