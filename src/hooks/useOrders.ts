import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { orderApi } from "../api/orderApi";
import type { OrderStatus, ServiceType } from "../types/order";

export const useMetrics = () => {
  return useQuery({
    queryKey: ["metrics"],
    queryFn: orderApi.getDashboardMetrics,
  });
};

export const useOrders = (
  filters?: { status?: OrderStatus | "All", service?: ServiceType | "All Services", search?: string, sort?: "Newest First" | "Oldest First" },
  page: number = 1,
  limit: number = 10
) => {
  return useQuery({
    queryKey: ["orders", filters, page, limit],
    queryFn: () => orderApi.getOrders(filters, page, limit),
  });
};

export const useUpdateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string, status: OrderStatus }) => orderApi.updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["metrics"] });
    },
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => orderApi.cancelOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["metrics"] });
    },
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof orderApi.createOrder>[0]) => orderApi.createOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["metrics"] });
    }
  });
};

export const useUpdateOrderDetails = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, details }: { id: string, details: Partial<Parameters<typeof orderApi.updateOrderDetails>[1]> }) => orderApi.updateOrderDetails(id, details),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["metrics"] });
    }
  });
};

export const useDeleteOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => orderApi.deleteOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["metrics"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    }
  });
};

export const useAnalytics = () => {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: () => orderApi.getAnalyticsData(),
    refetchInterval: 60000, // Refresh every minute for the dashboard feel
  });
};
