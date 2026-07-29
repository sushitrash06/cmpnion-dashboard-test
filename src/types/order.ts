import { z } from "zod";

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

export interface PaginatedResponse<T> {
  data: T[];
  totalItems: number;
  totalPages: number;
}

export interface AnalyticsData {
  kpis: {
    totalRevenue: { value: number; trend: number };
    occupancyRate: { value: number; trend: number };
    adr: { value: number; trend: number };
    revpar: { value: number; trend: number };
  };
  performance: { day: string; revenue: number; occupancy: number }[];
  demographics: { name: string; value: number; fill: string }[];
  ordersByService: { name: string; value: number }[];
  slaAlerts: { id: string; title: string; description: string; severity: "CRITICAL" | "WARNING"; action: string }[];
}

export const orderSchema = z.object({
  guestName: z.string().min(1, "Guest name is required"),
  roomNumber: z.string().min(1, "Room number is required"),
  service: z.enum(["Room Service", "Housekeeping", "Laundry", "Extra Bed", "Spa & Massage"] as const),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  amount: z.number().min(0, "Amount must be positive"),
  specialRequest: z.string().optional(),
});

export type OrderFormValues = z.infer<typeof orderSchema>;
