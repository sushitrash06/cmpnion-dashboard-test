import type { ServiceType, OrderStatus, PaymentStatus } from "../types/order";
import type { GuestStatus } from "../types/guest";

// --- Query Keys ---
export const QUERY_KEYS = {
  orders: "orders",
  metrics: "metrics",
  analytics: "analytics",
  guests: "guests",
  notifications: "notifications",
} as const;

// --- SLA ---
export const SLA_THRESHOLD_MS = 15 * 60 * 1000; // 15 minutes

// --- Service Types ---
export const SERVICE_TYPES: ServiceType[] = [
  "Room Service",
  "Housekeeping",
  "Laundry",
  "Extra Bed",
  "Spa & Massage",
];

// --- Order Statuses ---
export const ORDER_STATUSES: OrderStatus[] = [
  "New",
  "Pending Approval",
  "Acknowledged",
  "In Progress",
  "Completed",
  "Cancelled",
];

// --- Payment Statuses ---
export const PAYMENT_STATUSES: PaymentStatus[] = ["Paid", "Pending", "Failed"];

// --- Guest Statuses ---
export const GUEST_STATUSES: GuestStatus[] = [
  "Checked In",
  "Checked Out",
  "Reserved",
];

// --- Status Badge Config ---
export interface StatusBadgeConfig {
  label: string;
  className: string;
}

export const ORDER_STATUS_CONFIG: Record<OrderStatus, StatusBadgeConfig> = {
  New: { label: "NEW", className: "text-blue-600 bg-blue-50 border-blue-200" },
  Acknowledged: { label: "ACKNOWLEDGED", className: "text-orange-600 bg-orange-50 border-orange-200" },
  "In Progress": { label: "IN PROGRESS", className: "text-purple-600 bg-purple-50 border-purple-200" },
  Completed: { label: "COMPLETED", className: "text-green-600 bg-green-50 border-green-200" },
  Cancelled: { label: "CANCELLED", className: "text-gray-500 bg-gray-50 border-gray-200" },
  "Pending Approval": { label: "PENDING APPROVAL", className: "text-amber-600 bg-amber-50 border-amber-200" },
};

export const PAYMENT_STATUS_CONFIG: Record<PaymentStatus, StatusBadgeConfig> = {
  Paid: { label: "Paid", className: "text-emerald-600 font-medium" },
  Pending: { label: "Pending", className: "text-muted-foreground font-medium" },
  Failed: { label: "Failed Payment", className: "text-destructive font-medium" },
};

export const GUEST_STATUS_CONFIG: Record<GuestStatus, StatusBadgeConfig> = {
  "Checked In": { label: "Checked In", className: "text-emerald-600 bg-emerald-50 border-emerald-200" },
  "Checked Out": { label: "Checked Out", className: "text-gray-600 bg-gray-50 border-gray-200" },
  Reserved: { label: "Reserved", className: "text-blue-600 bg-blue-50 border-blue-200" },
};
