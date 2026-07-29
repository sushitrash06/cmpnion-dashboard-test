import { initialMockOrders } from "../data/mockOrders";
import type { Order, OrderStatus, ServiceType, DashboardMetrics } from "../types/order";

// Simulated in-memory database
let orders: Order[] = [...initialMockOrders];

// Simulated network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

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

export interface PaginatedResponse<T> {
  data: T[];
  totalItems: number;
  totalPages: number;
}

export const orderApi = {
  getOrders: async (
    filters?: { status?: OrderStatus | "All", service?: ServiceType | "All Services", search?: string, sort?: "Newest First" | "Oldest First" },
    page: number = 1,
    limit: number = 10
  ): Promise<PaginatedResponse<Order>> => {
    await delay(600); // Simulate network latency

    let result = [...orders];

    if (filters) {
      if (filters.status && filters.status !== "All") {
        result = result.filter(o => o.status === filters.status);
      }

      if (filters.service && filters.service !== "All Services") {
        result = result.filter(o => o.service === filters.service);
      }

      if (filters.search) {
        const query = filters.search.toLowerCase();
        result = result.filter(o =>
          o.guestName.toLowerCase().includes(query) ||
          o.id.toLowerCase().includes(query) ||
          o.roomNumber.toLowerCase().includes(query)
        );
      }

      if (filters.sort === "Oldest First") {
        result.sort((a, b) => new Date(a.orderTime).getTime() - new Date(b.orderTime).getTime());
      } else {
        result.sort((a, b) => new Date(b.orderTime).getTime() - new Date(a.orderTime).getTime());
      }
    }

    const totalItems = result.length;
    const totalPages = Math.ceil(totalItems / limit);
    const startIndex = (page - 1) * limit;
    const paginatedData = result.slice(startIndex, startIndex + limit);

    return {
      data: paginatedData,
      totalItems,
      totalPages
    };
  },

  getOrderById: async (id: string): Promise<Order | undefined> => {
    await delay(300);
    return orders.find(o => o.id === id);
  },

  updateOrderStatus: async (id: string, newStatus: OrderStatus): Promise<Order> => {
    await delay(500);
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) throw new Error("Order not found");

    orders[index] = { ...orders[index], status: newStatus };
    return orders[index];
  },

  updateOrderDetails: async (id: string, details: Partial<Order>): Promise<Order> => {
    await delay(500);
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) throw new Error("Order not found");

    orders[index] = { ...orders[index], ...details };
    return orders[index];
  },

  createOrder: async (orderData: Omit<Order, "id" | "orderTime" | "status" | "paymentStatus"> & { status?: OrderStatus, paymentStatus?: "Paid"|"Pending"|"Failed" }): Promise<Order> => {
    await delay(500);
    const newId = `ORD-${String(orders.length + 1001).padStart(4, '0')}`;
    
    // Approval flow for large Extra Bed quantities
    let status = orderData.status || "New";
    if (orderData.service === "Extra Bed" && orderData.quantity > 1) {
      status = "Pending Approval";
    }

    const newOrder: Order = { 
      ...orderData, 
      id: newId,
      orderTime: new Date().toISOString(),
      status,
      paymentStatus: orderData.paymentStatus || "Pending"
    };
    orders = [newOrder, ...orders];
    return newOrder;
  },

  deleteOrder: async (id: string): Promise<void> => {
    await delay(500);
    orders = orders.filter(o => o.id !== id);
  },

  cancelOrder: async (id: string): Promise<Order> => {
    await delay(500);
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) throw new Error("Order not found");

    if (orders[index].status === "Completed") {
      throw new Error("Cannot cancel a completed order");
    }

    orders[index] = { ...orders[index], status: "Cancelled" };
    return orders[index];
  },

  getAnalyticsData: async (): Promise<AnalyticsData> => {
    await delay(300);
    
    // 1. KPIs
    const kpis = {
      totalRevenue: { value: 428940, trend: 12.4 },
      occupancyRate: { value: 84.2, trend: 3.1 },
      adr: { value: 312, trend: -0.8 },
      revpar: { value: 262.70, trend: 8.2 },
    };

    // 2. Performance (Revenue vs Occupancy Bar Chart)
    const performance = Array.from({length: 30}).map((_, i) => ({
      day: `Day ${i + 1}`,
      revenue: Math.floor(Math.random() * 20000) + 10000,
      occupancy: Math.floor(Math.random() * 40) + 40,
    }));

    // 3. Guest Demographics
    const demographics = [
      { name: "Platinum Elite", value: 58, fill: "hsl(215 16% 15%)" }, // Dark
      { name: "Gold Status", value: 24, fill: "hsl(215 16% 75%)" }, // Light gray
      { name: "Non-Members", value: 18, fill: "hsl(215 16% 90%)" }, // Lighter gray
    ];

    // 4. Orders by Service
    const ordersByService = [
      { name: "In-Room Dining", value: 1240 },
      { name: "Spa & Wellness", value: 850 },
      { name: "Housekeeping Requests", value: 420 },
      { name: "Concierge Services", value: 210 },
    ];

    // 5. SLA Breach Alerts
    const slaAlerts: AnalyticsData['slaAlerts'] = [
      {
        id: "ALT-1",
        title: "Priority Room Cleaning Delay",
        description: "Suite 402 waiting > 45 minutes for turnover.",
        severity: "CRITICAL",
        action: "Assign Staff"
      },
      {
        id: "ALT-2",
        title: "Dining Order Backlog",
        description: "Kitchen reporting 25+ minute prep times for 'The Grill'.",
        severity: "WARNING",
        action: "View Orders"
      }
    ];

    return {
      kpis,
      performance,
      demographics,
      ordersByService,
      slaAlerts
    };
  },

  getDashboardMetrics: async (): Promise<DashboardMetrics> => {
    await delay(500);

    const activeGuests = 142; // static mock
    const pendingOrders = orders.filter(o => o.status === "New" || o.status === "Acknowledged" || o.status === "In Progress").length;

    const now = new Date().getTime();
    const criticalSlaOrders = orders.filter(o => {
      if (o.status !== "New") return false;
      const orderTime = new Date(o.orderTime).getTime();
      return (now - orderTime) > 15 * 60 * 1000; // 15 minutes
    }).length;

    const completedOrders = orders.filter(o => o.status === "Completed").length;
    const revenueToday = orders.reduce((acc, o) => acc + (o.status !== "Cancelled" ? o.amount : 0), 4150); // Start with some base revenue

    const averageOrderValue = Math.round(revenueToday / (completedOrders + 80)); // 80 previous orders

    return {
      activeGuests,
      pendingOrders,
      criticalSlaOrders,
      revenueToday,
      completedOrders,
      averageOrderValue
    };
  }
};
