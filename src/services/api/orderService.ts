import apiClient, { ApiResponse } from './client';

// Order-related types
export interface Order {
  id: number;
  userid: number;
  total_amount: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'processing';
  created_at?: string;
  updated_at?: string;
}

export interface OrderItem {
  id: number;
  orderid: number;
  productid: number;
  amount: number;
  price: number;
  created_at?: string;
}

export interface CreateOrderResponse {
  success?: string;
  order: Order;
  items: OrderItem[];
}

export interface ConfirmOrderRequest {
  orderId: number;
}

export interface ConfirmOrderResponse {
  success?: string;
  order: Order;
}

// Order service functions
export const orderService = {
  // Create order from cart
  createOrder: async () => {
    return apiClient.post<ApiResponse<CreateOrderResponse>>('/api/orders/create');
  },

  // Confirm order
  confirmOrder: async (data: ConfirmOrderRequest) => {
    return apiClient.post<ApiResponse<ConfirmOrderResponse>>('/api/orders/confirm', data);
  }
};