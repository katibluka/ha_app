import apiClient, { ApiResponse } from './client';

// Cart-related types
export interface CartItem {
  amount: number;
  id: number;
  productid: number;
  userid: number;
  created_at?: string;
  updated_at?: string;
}

export interface AddToCartRequest {
  productid: number;
  amount: number;
}

export interface CartResponse {
  success?: boolean;
  message?: string;
  data?: CartItem[];
  error?: string;
}

export interface SyncCartRequest {
  thecards: AddToCartRequest[];
}

// New interfaces for order functionality
export interface OrderItem {
  productId: number;
  amount?: number;
}

export interface UserInfo {
  name: string;
  address: string;
  phone: string;
}

export interface NewOrderRequest {
  neworder: OrderItem[];
  infoofuser: UserInfo;
  token: string;
}

export interface OrderResponse {
  success?: boolean;
  message?: string;
  Information?: string;
  error?: string;
}

// Cart service functions
export const cartService = {
  // Add item to cart
  addToCart: async (data: AddToCartRequest) => {
    return apiClient.post<ApiResponse<CartResponse>>('/api/cart/add', data);
  },

  // Get all cart items
  getCartItems: async () => {
    return apiClient.get<ApiResponse<CartResponse>>('/api/cart/');
  },

  // Update cart item amount
  updateCartAmount: async (id: number, amount: number) => {
    return apiClient.put<ApiResponse<CartResponse>>(`/api/cart/${id}`, { amount });
  },

  // Remove item from cart
  removeFromCart: async (id: number) => {
    return apiClient.delete<ApiResponse<CartResponse>>(`/api/cart/${id}`);
  },

  // Clear user cart
  clearCart: async () => {
    return apiClient.delete<ApiResponse<CartResponse>>('/api/cart/');
  },

  // Sync cart after login
  syncCartAfterLogin: async (data: SyncCartRequest) => {
    return apiClient.post<ApiResponse<CartResponse>>('/api/cart/AddToCardAfterLogin', data);
  },

  // Add new order
  addNewOrder: async (data: NewOrderRequest) => {
    return apiClient.post<ApiResponse<OrderResponse>>('/api/orders/new', data);
  },
  
  // Add amount to cart item
  addAmount: async (data: { productid: number; amount: number; token: string }) => {
    return apiClient.post<ApiResponse<CartResponse>>('/api/cart/add-amount', data);
  },
  
  // Minus amount from cart item
  minusAmount: async (data: { productid: number; amount: number; token: string }) => {
    return apiClient.post<ApiResponse<CartResponse>>('/api/cart/minus-amount', data);
  },
  
  // Delete cart item
  deleteCartItem: async (data: { productid: number }) => {
    return apiClient.post<ApiResponse<CartResponse>>('/api/cart/delete-item', data);
  }
};