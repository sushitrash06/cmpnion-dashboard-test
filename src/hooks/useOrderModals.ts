import { useState, useCallback } from "react";
import type { Order, OrderFormValues } from "../types/order";
import { useForm } from "react-hook-form";
import { orderSchema } from "../types/order";
import { zodResolver } from "@hookform/resolvers/zod";

export function useOrderModals() {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const createForm = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: { guestName: "", roomNumber: "", quantity: 1, amount: 0, specialRequest: "" }
  });

  const editForm = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
  });

  const openDetails = useCallback((order: Order) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  }, []);

  const openEdit = useCallback((order: Order) => {
    setSelectedOrder(order);
    editForm.reset(order);
    setIsEditOpen(true);
  }, [editForm]);

  const openDelete = useCallback((order: Order) => {
    setSelectedOrder(order);
    setIsDeleteOpen(true);
  }, []);

  return {
    selectedOrder,
    isDetailsOpen, setIsDetailsOpen,
    isCreateOpen, setIsCreateOpen,
    isEditOpen, setIsEditOpen,
    isDeleteOpen, setIsDeleteOpen,
    createForm, editForm,
    openDetails, openEdit, openDelete
  };
}
