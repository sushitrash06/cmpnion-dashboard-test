import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orderApi } from "../api/orderApi";
import type { OrderStatus, ServiceType, OrderFormValues } from "../types/order";
import { QUERY_KEYS } from "../constants";

export function useOrders(
  filters: { status?: OrderStatus | "All", service?: ServiceType | "All Services", search?: string, sort?: "Newest First" | "Oldest First", page?: number }
) {
  return useQuery({
    queryKey: [QUERY_KEYS.orders, filters],
    queryFn: () => orderApi.getOrders(filters),
  });
}

export function useDashboardMetrics() {
  return useQuery({
    queryKey: [QUERY_KEYS.metrics],
    queryFn: () => orderApi.getDashboardMetrics(),
    refetchInterval: 30000,
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, status }: { id: string, status: OrderStatus }) => orderApi.updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.orders] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.metrics] });
    },
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: OrderFormValues) => orderApi.createOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.orders] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.metrics] });
    },
  });
}

export function useUpdateOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string, data: Partial<OrderFormValues> }) => orderApi.updateOrder(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.orders] });
    },
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => orderApi.deleteOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.orders] });
      queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.metrics] });
    },
  });
}
