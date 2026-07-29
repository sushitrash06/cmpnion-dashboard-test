export type GuestStatus = "Checked In" | "Checked Out" | "Reserved";

export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  roomNumber: string;
  checkInDate: string; // ISO string
  checkOutDate: string; // ISO string
  status: GuestStatus;
}

import { z } from "zod";

export const guestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone is required"),
  roomNumber: z.string().min(1, "Room number is required"),
  checkInDate: z.string().min(1, "Check-in date is required"),
  checkOutDate: z.string().min(1, "Check-out date is required"),
  status: z.enum(["Checked In", "Checked Out", "Reserved"] as const)
});

export type GuestFormValues = z.infer<typeof guestSchema>;
