import apiClient, { ApiResponse } from './client';

// User-related types
export interface UserProfile {
  id: number;
  email: string;
  firstname: string;
  secendname: string;
  role: string;
  created_at: string;
  updated_at: string;
  phone?: string;
  image?: string;
  accountverified?: boolean;
  verifyotp?: boolean;
  accountstatus?: 'pending' | 'approved' | 'rejected';
}

export interface GetUserResponse {
  success: boolean;
  data: UserProfile;
}

export interface UpdateProfileRequest {
  firstname?: string;
  secendname?: string;
  email?: string;
  phone?: string;
  image?: string;
}

// User service functions
export const userService = {
  // Get current user
  getCurrentUser: async () => {
    return apiClient.get<ApiResponse<GetUserResponse>>('/api/users/me');
  },

  // Update user profile
  updateProfile: async (data: UpdateProfileRequest) => {
    return apiClient.put<ApiResponse<GetUserResponse>>('/api/users/me', data);
  },

  // Delete user
  deleteUser: async () => {
    return apiClient.delete<ApiResponse<{ message: string }>>('/api/users/me');
  }
};