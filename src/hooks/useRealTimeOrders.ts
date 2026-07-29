import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { orderApi } from "../api/orderApi";
import { notificationApi } from "../api/notificationApi";
import { toast } from "sonner";
import { trackEvent } from "../utils/analytics";

const MOCK_GUESTS = ["Alice Freeman", "Bob Dylan", "Charlie Chaplin", "Diana Prince"];
const MOCK_ROOMS = ["101", "205", "310", "412"];
const MOCK_SERVICES = ["Room Service", "Housekeeping", "Laundry", "Spa & Massage"] as const;

export const useRealTimeOrders = (enabled = true) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;

    // Simulate a new order arriving every 45-60 seconds
    const interval = setInterval(() => {
      const randomGuest = MOCK_GUESTS[Math.floor(Math.random() * MOCK_GUESTS.length)];
      const randomRoom = MOCK_ROOMS[Math.floor(Math.random() * MOCK_ROOMS.length)];
      const randomService = MOCK_SERVICES[Math.floor(Math.random() * MOCK_SERVICES.length)];
      
      const newOrderData = {
        guestName: randomGuest,
        roomNumber: randomRoom,
        service: randomService,
        quantity: 1,
        amount: Math.floor(Math.random() * 50) + 10,
        specialRequest: "Generated automatically",
      };

      orderApi.createOrder(newOrderData).then((order) => {
        toast.info(`New Request: ${order.service} for Room ${order.roomNumber}`, {
          description: "Incoming order received via realtime channel.",
        });
        
        notificationApi.addNotification({
          title: "New Order Received",
          message: `Room ${order.roomNumber} ordered ${order.service}.`,
          type: "ORDER",
          link: `/orders?orderId=${order.id}`
        });
        
        trackEvent("Real-time Order Received", { service: order.service });
        
        queryClient.invalidateQueries({ queryKey: ["orders"] });
        queryClient.invalidateQueries({ queryKey: ["metrics"] });
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      });
      
    }, Math.random() * 15000 + 45000); // 45s to 60s

    return () => clearInterval(interval);
  }, [enabled, queryClient]);
};
