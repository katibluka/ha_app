import { productService } from '@/src/services/api/productService';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';

// Define the SearchProductRequest interface locally
interface SearchProductRequest {
  searchname: string;
}

// Product hooks
export const useProducts = () => {
  return useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const response = await productService.getAllProducts();
      return response.data.data;
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
};

export const useProductById = (id: number) => {
  return useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const response = await productService.getProductById(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

export const useProductsByCategory = (categoryId: number) => {
  return useQuery({
    queryKey: ['products', 'category', categoryId],
    queryFn: async () => {
      const response = await productService.getProductsByCategory(categoryId);
      return response.data.data;
    },
    enabled: !!categoryId,
  });
};

export const useSearchProducts = () => {
  return useMutation({
    mutationFn: (data: SearchProductRequest) => productService.searchProducts(data),
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to search products';
      Toast.show({
        type: 'error',
        text1: 'Search Error',
        text2: errorMessage,
      });
    },
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: FormData) => productService.createProduct(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to create product';
      Toast.show({
        type: 'error',
        text1: 'Product Error',
        text2: errorMessage,
      });
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: FormData }) => 
      productService.updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to update product';
      Toast.show({
        type: 'error',
        text1: 'Product Error',
        text2: errorMessage,
      });
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => productService.deleteProduct(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to delete product';
      Toast.show({
        type: 'error',
        text1: 'Product Error',
        text2: errorMessage,
      });
    },
  });
};

// Category hooks
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await productService.getCategories();
      return response.data.data;
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useCategoryById = (id: number) => {
  return useQuery({
    queryKey: ['category', id],
    queryFn: async () => {
      const response = await productService.getCategoryById(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

export const useCreateCategory = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: Partial<any>) => productService.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to create category';
      Toast.show({
        type: 'error',
        text1: 'Category Error',
        text2: errorMessage,
      });
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<any> }) => 
      productService.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to update category';
      Toast.show({
        type: 'error',
        text1: 'Category Error',
        text2: errorMessage,
      });
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => productService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to delete category';
      Toast.show({
        type: 'error',
        text1: 'Category Error',
        text2: errorMessage,
      });
    },
  });
};

// Group hooks
export const useGroups = () => {
  return useQuery({
    queryKey: ['groups'],
    queryFn: async () => {
      const response = await productService.getGroups();
      return response.data.data;
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useGroupById = (id: number) => {
  return useQuery({
    queryKey: ['group', id],
    queryFn: async () => {
      const response = await productService.getGroupById(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

export const useGroupsByAnimalId = (animalId: number) => {
  return useQuery({
    queryKey: ['groups', 'animal', animalId],
    queryFn: async () => {
      const response = await productService.getGroupsByAnimalId(animalId);
      return response.data.data;
    },
    enabled: !!animalId,
  });
};

export const useCreateGroup = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: Partial<any>) => productService.createGroup(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to create group';
      Toast.show({
        type: 'error',
        text1: 'Group Error',
        text2: errorMessage,
      });
    },
  });
};

export const useUpdateGroup = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<any> }) => 
      productService.updateGroup(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to update group';
      Toast.show({
        type: 'error',
        text1: 'Group Error',
        text2: errorMessage,
      });
    },
  });
};

export const useDeleteGroup = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => productService.deleteGroup(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to delete group';
      Toast.show({
        type: 'error',
        text1: 'Group Error',
        text2: errorMessage,
      });
    },
  });
};

// Item hooks
export const useItems = () => {
  return useQuery({
    queryKey: ['items'],
    queryFn: async () => {
      const response = await productService.getItems();
      return response.data.data;
    },
    staleTime: 1000 * 60 * 60, // 1 hour
  });
};

export const useItemById = (id: number) => {
  return useQuery({
    queryKey: ['item', id],
    queryFn: async () => {
      const response = await productService.getItemById(id);
      return response.data.data;
    },
    enabled: !!id,
  });
};

export const useItemsByGroupId = (groupId: number) => {
  return useQuery({
    queryKey: ['items', 'group', groupId],
    queryFn: async () => {
      const response = await productService.getItemsByGroupId(groupId);
      return response.data.data;
    },
    enabled: !!groupId,
  });
};

export const useCreateItem = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: Partial<any>) => productService.createItem(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to create item';
      Toast.show({
        type: 'error',
        text1: 'Item Error',
        text2: errorMessage,
      });
    },
  });
};

export const useUpdateItem = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<any> }) => 
      productService.updateItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to update item';
      Toast.show({
        type: 'error',
        text1: 'Item Error',
        text2: errorMessage,
      });
    },
  });
};

export const useDeleteItem = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => productService.deleteItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.error || 'Failed to delete item';
      Toast.show({
        type: 'error',
        text1: 'Item Error',
        text2: errorMessage,
      });
    },
  });
};