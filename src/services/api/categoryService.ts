import apiClient, { ApiResponse } from './client';

// Category-related types
export interface Category {
  code: string;
  created_at: string;
  id: number;
  name_i18n: {
    ar: string;
    en: string;
    fr: string;
  };
  image: string;
  updated_at: string;
}

export interface Group {
  code: string;
  id: number;
  animal_id?: number;
  name_i18n: {
    ar: string;
    en: string;
    fr: string;
  };
}

export interface Item {
  code: string;
  id: number;
  name_i18n: {
    ar: string;
    en: string;
    fr: string;
  };
  group_id: number;
}

// Category service functions
export const categoryService = {
  // Get all categories
  getCategories: async () => {
    return apiClient.get<ApiResponse<{ data: Category[] }>>('/GetCategorys');
  },

  // Get groups
  getGroups: async () => {
    return apiClient.get<ApiResponse<{ data: Group[] }>>('/GetGroups');
  },

  // Get items
  getItems: async () => {
    return apiClient.get<ApiResponse<{ data: Item[] }>>('/GetGroupItmes');
  },
};