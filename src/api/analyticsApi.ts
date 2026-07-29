import type { AnalyticsData } from "../types/order";
import { initialMockOrders } from "../data/mockOrders";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const analyticsApi = {
  getAnalyticsData: async (timeRange: "7d" | "30d" = "30d"): Promise<AnalyticsData> => {
    await delay(1200); // Simulate slow query for dashboard
    
    // In a real app, this would aggregate data from DB
    const days = timeRange === "7d" ? 7 : 30;
    
    // Generate deterministic chart data based on timeRange
    // rather than random Math.random() for stability in testing
    const performance = Array.from({ length: days }).map((_, i) => ({
      day: `Day ${i + 1}`,
      revenue: Math.floor(2500 + Math.sin(i) * 1000 + (i * 50)),
      occupancy: Math.floor(65 + Math.sin(i) * 15 + (i * 0.5)),
    }));

    return {
      kpis: {
        totalRevenue: { value: 124500, trend: 12.5 },
        occupancyRate: { value: 78.5, trend: 4.2 },
        adr: { value: 245, trend: -1.5 },
        revpar: { value: 192.32, trend: 2.8 },
      },
      performance,
      demographics: [
        { name: "Business", value: 45, fill: "#0f172a" },
        { name: "Leisure", value: 35, fill: "#475569" },
        { name: "Group", value: 15, fill: "#94a3b8" },
        { name: "Other", value: 5, fill: "#cbd5e1" },
      ],
      ordersByService: [
        { name: "Room Service", value: 1245 },
        { name: "Housekeeping", value: 980 },
        { name: "Laundry", value: 450 },
        { name: "Spa & Massage", value: 320 },
      ],
      slaAlerts: [
        {
          id: "sla-1",
          title: "High Room Service Volume",
          description: "Average delivery time exceeded 30 mins in the last 2 hours.",
          severity: "CRITICAL",
          action: "Assign more staff",
        },
        {
          id: "sla-2",
          title: "Housekeeping Delays",
          description: "5 rooms pending cleaning past 3 PM SLA.",
          severity: "WARNING",
          action: "View pending rooms",
        }
      ]
    };
  }
};
