export type ServiceType = 
  | "Room Service" 
  | "Housekeeping" 
  | "Laundry" 
  | "Extra Bed" 
  | "Spa & Massage";

export type OrderStatus = "New" | "Acknowledged" | "In Progress" | "Completed" | "Cancelled" | "Pending Approval";
export type PaymentStatus = "Paid" | "Pending" | "Failed";

export interface Order {
  id: string;
  guestName: string;
  roomNumber: string;
  service: ServiceType;
  quantity: number;
  amount: number;
  specialRequest?: string;
  orderTime: string; // ISO Date String
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}

export interface DashboardMetrics {
  activeGuests: number;
  pendingOrders: number;
  criticalSlaOrders: number;
  revenueToday: number;
  completedOrders: number;
  averageOrderValue: number;
}
