import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  createProductRequest,
  deleteProductRequest,
  fetchAdminMessages,
  fetchAdminOrders,
  fetchAdminProduct,
  fetchAdminProducts,
  fetchAdminStats,
  markMessageReadRequest,
  updateOrderStatusRequest,
  updateProductRequest,
  uploadImagesRequest,
} from '@/api/admin';
import { getErrorMessage } from '@/api/client';

export const adminKeys = {
  all: ['admin'],
  stats: ['admin', 'stats'],
  products: (params) => ['admin', 'products', params],
  product: (id) => ['admin', 'product', String(id)],
  orders: (params) => ['admin', 'orders', params],
  messages: (params) => ['admin', 'messages', params],
};

export function useAdminStats() {
  return useQuery({
    queryKey: adminKeys.stats,
    queryFn: fetchAdminStats,
    staleTime: 30 * 1000,
  });
}

export function useAdminProducts(params = {}) {
  return useQuery({
    queryKey: adminKeys.products(params),
    queryFn: () => fetchAdminProducts(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminProduct(id) {
  return useQuery({
    queryKey: adminKeys.product(id),
    queryFn: () => fetchAdminProduct(id),
    enabled: Boolean(id) && id !== 'new',
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProductRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product created');
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to create product')),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProductRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product updated');
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to update product')),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteProductRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product deleted');
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to delete product')),
  });
}

export function useAdminOrders(params = {}) {
  return useQuery({
    queryKey: adminKeys.orders(params),
    queryFn: () => fetchAdminOrders(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminMessages(params = {}) {
  return useQuery({
    queryKey: adminKeys.messages(params),
    queryFn: () => fetchAdminMessages(params),
    placeholderData: keepPreviousData,
  });
}

export function useMarkMessageRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markMessageReadRequest,
    onSuccess: (_response, id) => {
      queryClient.setQueriesData({ queryKey: ['admin', 'messages'] }, (current) => {
        if (!current?.data) return current;
        return {
          ...current,
          data: current.data.map((message) =>
            message.id === id ? { ...message, isRead: true } : message
          ),
        };
      });
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to update message')),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateOrderStatusRequest,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast.success(response.message || 'Order updated');
    },
    onError: (error) => toast.error(getErrorMessage(error, 'Unable to update order')),
  });
}

export function useUploadImages() {
  return useMutation({
    mutationFn: uploadImagesRequest,
    onError: (error) => toast.error(getErrorMessage(error, 'Image upload failed')),
  });
}
