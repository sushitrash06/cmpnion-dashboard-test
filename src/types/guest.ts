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
