import { categoryService } from '@/src/services/api/categoryService';
import { useQuery } from '@tanstack/react-query';

// Category hooks
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await categoryService.getCategories();
      return response.data.data;
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useGroups = () => {
  return useQuery({
    queryKey: ['groups'],
    queryFn: async () => {
      const response = await categoryService.getGroups();
      return response.data.data;
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useItems = () => {
  return useQuery({
    queryKey: ['items'],
    queryFn: async () => {
      const response = await categoryService.getItems();
      return response.data.data;
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};