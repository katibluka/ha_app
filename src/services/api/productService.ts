import { Fields } from '@/types/types';
import apiClient, { ApiResponse } from './client';

// Product-related types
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

export interface ProductImage {
  url: string;
  id: string;
}

export interface Product {
  id: number;
  title_i18n: {
    fr: string;
    en: string;
    ar: string;
  };
  description_i18n: {
    fr: string;
    en: string;
    ar: string;
  };
  animal_id: number;
  group_id: number;
  itmes_id: number;
  stars: number;
  price: string;
  image: string;
  images: ProductImage[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
  comments?: {
    id: string;
    text: string;
  }[];
}

export interface AddProductRequest {
  title_fr: string;
  title_en: string;
  title_ar: string;
  description_fr: string;
  description_en: string;
  description_ar: string;
  price: string;
  animal_type: number;
  category_group: number;
  category_item: number;
  image: {
    uri: string;
    width: number;
    height: number;
    type?: string;
    fileName?: string | null;
    fileSize?: number;
    mimeType?: string;
    base64?: string | null;
  } | null;
  images: {
    uri: string;
    width: number;
    height: number;
    fileSize?: number;
    type?: string;
    fileName?: string | null;
    mimeType?: string;
    base64?: string | null;
  }[];
  stars: number;
}

interface ProductsResponse {
  data: Fields[];
}

export interface SearchProductRequest {
  searchname: string;
}

// Product service functions
export const productService = {
  // Search products
  searchProducts: async (data: SearchProductRequest) => {
    return apiClient.post<ApiResponse<{ data: Product[] }>>('/app/search', data);
  },

  // Get all products
  getAllProducts: async () => {
    return apiClient.get<ApiResponse<{ data: Product[] }>>('/api/products/');
  },

  // Get product by ID
  getProductById: async (id: number) => {
    return apiClient.get<ApiResponse<{ data: Product }>>(`/api/products/${id}`);
  },

  // Get products by category
  getProductsByCategory: async (categoryId: number) => {
    return apiClient.get<ApiResponse<{ data: Product[] }>>(`/api/products/category/${categoryId}`);
  },

  // Create product
  createProduct: async (data: FormData) => {
    return apiClient.post<ApiResponse<{ data: Product }>>('/api/products/', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Update product
  updateProduct: async (id: number, data: FormData) => {
    return apiClient.put<ApiResponse<{ data: Product }>>(`/api/products/${id}`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Delete product
  deleteProduct: async (id: number) => {
    return apiClient.delete<ApiResponse<{ message: string }>>(`/api/products/${id}`);
  },

  // Get categories
  getCategories: async () => {
    return apiClient.get<ApiResponse<{ data: Category[] }>>('/api/categories/');
  },

  // Get category by ID
  getCategoryById: async (id: number) => {
    return apiClient.get<ApiResponse<{ data: Category }>>(`/api/categories/${id}`);
  },

  // Create category
  createCategory: async (data: Partial<Category>) => {
    return apiClient.post<ApiResponse<{ data: Category }>>('/api/categories/', data);
  },

  // Update category
  updateCategory: async (id: number, data: Partial<Category>) => {
    return apiClient.put<ApiResponse<{ data: Category }>>(`/api/categories/${id}`, data);
  },

  // Delete category
  deleteCategory: async (id: number) => {
    return apiClient.delete<ApiResponse<{ message: string }>>(`/api/categories/${id}`);
  },

  // Get groups
  getGroups: async () => {
    return apiClient.get<ApiResponse<{ data: Group[] }>>('/api/categories/groups');
  },

  // Get group by ID
  getGroupById: async (id: number) => {
    return apiClient.get<ApiResponse<{ data: Group }>>(`/api/categories/groups/${id}`);
  },

  // Get groups by animal ID
  getGroupsByAnimalId: async (animalId: number) => {
    return apiClient.get<ApiResponse<{ data: Group[] }>>(`/api/categories/groups/animal/${animalId}`);
  },

  // Create group
  createGroup: async (data: Partial<Group>) => {
    return apiClient.post<ApiResponse<{ data: Group }>>('/api/categories/groups', data);
  },

  // Update group
  updateGroup: async (id: number, data: Partial<Group>) => {
    return apiClient.put<ApiResponse<{ data: Group }>>(`/api/categories/groups/${id}`, data);
  },

  // Delete group
  deleteGroup: async (id: number) => {
    return apiClient.delete<ApiResponse<{ message: string }>>(`/api/categories/groups/${id}`);
  },

  // Get items
  getItems: async () => {
    return apiClient.get<ApiResponse<{ data: Item[] }>>('/api/categories/items');
  },

  // Get item by ID
  getItemById: async (id: number) => {
    return apiClient.get<ApiResponse<{ data: Item }>>(`/api/categories/items/${id}`);
  },

  // Get items by group ID
  getItemsByGroupId: async (groupId: number) => {
    return apiClient.get<ApiResponse<{ data: Item[] }>>(`/api/categories/items/group/${groupId}`);
  },

  // Create item
  createItem: async (data: Partial<Item>) => {
    return apiClient.post<ApiResponse<{ data: Item }>>('/api/categories/items', data);
  },

  // Update item
  updateItem: async (id: number, data: Partial<Item>) => {
    return apiClient.put<ApiResponse<{ data: Item }>>(`/api/categories/items/${id}`, data);
  },

  // Delete item
  deleteItem: async (id: number) => {
    return apiClient.delete<ApiResponse<{ message: string }>>(`/api/categories/items/${id}`);
  }
};