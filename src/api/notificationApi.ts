import { initialMockOrders } from "../data/mockOrders";
import { isSlaBreached } from "../utils/order";

export type NotificationType = "ORDER" | "SLA" | "SYSTEM";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

// Dynamically generate notifications from mock orders so they match
const initialNotifications: AppNotification[] = initialMockOrders.map((order, idx) => {
  const breached = isSlaBreached(order);
  
  let type: NotificationType = "ORDER";
  let title = "Order Update";
  let message = `Room ${order.roomNumber} - ${order.service} is ${order.status}.`;
  let isRead = true; // Mark older updates as read by default

  if (breached) {
    type = "SLA";
    title = "Critical SLA Breach";
    message = `Room ${order.roomNumber} waiting > 15 mins for ${order.service}.`;
    isRead = false; // SLA breaches should be unread
  } else if (order.status === "New") {
    title = "New Order Received";
    message = `Room ${order.roomNumber} ordered ${order.service}.`;
    isRead = false; // New orders should be unread
  }

  return {
    id: `NOTIF-${order.id}`,
    title,
    message,
    type,
    isRead,
    createdAt: order.orderTime,
    link: `/orders?orderId=${order.id}`
  };
});

// Add one system notification just to show variety
initialNotifications.unshift({
  id: "NOTIF-SYS-1",
  title: "System Update",
  message: "Dashboard successfully deployed to v1.2.0.",
  type: "SYSTEM",
  isRead: true,
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
});

let notifications: AppNotification[] = [...initialNotifications];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const notificationApi = {
  getNotifications: async (): Promise<AppNotification[]> => {
    await delay(300);
    // Sort by newest first
    return [...notifications].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  markAsRead: async (id: string): Promise<AppNotification> => {
    await delay(200);
    const index = notifications.findIndex(n => n.id === id);
    if (index === -1) throw new Error("Notification not found");
    
    notifications[index] = { ...notifications[index], isRead: true };
    return notifications[index];
  },

  markAllAsRead: async (): Promise<void> => {
    await delay(300);
    notifications = notifications.map(n => ({ ...n, isRead: true }));
  },

  addNotification: async (notif: Omit<AppNotification, "id" | "createdAt" | "isRead">): Promise<AppNotification> => {
    await delay(100);
    const newNotif: AppNotification = {
      ...notif,
      id: `NOTIF-${Date.now()}`,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    notifications = [newNotif, ...notifications];
    return newNotif;
  }
};
