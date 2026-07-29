import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { guestApi } from "../api/guestApi";
import type { Guest, GuestStatus } from "../types/guest";

export const useGuests = (
  filters?: { search?: string, status?: GuestStatus | "All" },
  page: number = 1,
  limit: number = 10
) => {
  return useQuery({
    queryKey: ["guests", filters, page, limit],
    queryFn: () => guestApi.getGuests(filters, page, limit),
  });
};

export const useCreateGuest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (guestData: Omit<Guest, "id">) => guestApi.createGuest(guestData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guests"] });
    },
  });
};

export const useUpdateGuest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...guestData }: { id: string } & Partial<Omit<Guest, "id">>) =>
      guestApi.updateGuest(id, guestData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guests"] });
    },
  });
};

export const useDeleteGuest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => guestApi.deleteGuest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["guests"] });
    },
  });
};
