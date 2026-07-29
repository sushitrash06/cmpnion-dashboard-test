import { useState, useCallback } from "react";
import type { Guest, GuestFormValues } from "../types/guest";
import { useForm } from "react-hook-form";
import { guestSchema } from "../types/guest";
import { zodResolver } from "@hookform/resolvers/zod";
import { formatInputDate } from "../utils/date";

export function useGuestModals() {
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const createForm = useForm<GuestFormValues>({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      name: "", email: "", phone: "", roomNumber: "",
      checkInDate: formatInputDate(new Date()),
      checkOutDate: formatInputDate(new Date(Date.now() + 86400000)),
      status: "Reserved",
    }
  });

  const editForm = useForm<GuestFormValues>({
    resolver: zodResolver(guestSchema),
  });

  const openEdit = useCallback((guest: Guest) => {
    setSelectedGuest(guest);
    editForm.reset({
      name: guest.name, email: guest.email, phone: guest.phone,
      roomNumber: guest.roomNumber,
      checkInDate: formatInputDate(guest.checkInDate),
      checkOutDate: formatInputDate(guest.checkOutDate),
      status: guest.status,
    });
    setIsEditOpen(true);
  }, [editForm]);

  const openDelete = useCallback((guest: Guest) => {
    setSelectedGuest(guest);
    setIsDeleteOpen(true);
  }, []);

  return {
    selectedGuest,
    isCreateOpen, setIsCreateOpen,
    isEditOpen, setIsEditOpen,
    isDeleteOpen, setIsDeleteOpen,
    createForm, editForm,
    openEdit, openDelete
  };
}
