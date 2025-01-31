import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createOrderRequest, fetchMyOrders, fetchOrder } from '@/api/orders';

export const orderKeys = {
  all: ['orders'],
  mine: ['orders', 'mine'],
  detail: (id) => ['orders', 'detail', String(id)],
};

export function useMyOrders() {
  return useQuery({
    queryKey: orderKeys.mine,
    queryFn: () => fetchMyOrders({ limit: 50 }),
    staleTime: 30 * 1000,
  });
}

export function useOrder(id) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => fetchOrder(id),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createOrderRequest,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['admin'] });
      queryClient.setQueryData(orderKeys.detail(response.data.id), response);
    },
  });
}
