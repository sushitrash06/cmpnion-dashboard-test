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

const initialNotifications: AppNotification[] = [
  {
    id: "NOTIF-1",
    title: "Critical SLA Breach",
    message: "Suite 402 waiting > 45 minutes for turnover.",
    type: "SLA",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(), // 5 mins ago
  },
  {
    id: "NOTIF-2",
    title: "New Order Received",
    message: "Room 101 ordered In-Room Dining.",
    type: "ORDER",
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 mins ago
  },
  {
    id: "NOTIF-3",
    title: "System Update",
    message: "Dashboard successfully deployed to v1.2.0.",
    type: "SYSTEM",
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
  }
];

let notifications: AppNotification[] = [...initialNotifications];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const notificationApi = {
  getNotifications: async (): Promise<AppNotification[]> => {
    await delay(300);
    return [...notifications];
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
