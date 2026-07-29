import type { Order } from "../types/order";

// Function to generate relative times for SLA testing
const getRelativeTime = (minutesAgo: number) => {
  const date = new Date();
  date.setMinutes(date.getMinutes() - minutesAgo);
  return date.toISOString();
};

export const initialMockOrders: Order[] = [
  {
    id: "ORD-1001",
    guestName: "John Smith",
    roomNumber: "204",
    service: "Room Service",
    quantity: 2,
    amount: 45,
    specialRequest: "Please deliver to the room before 8 PM.",
    orderTime: getRelativeTime(18), // 18 mins ago (SLA Breached if New)
    status: "New",
    paymentStatus: "Pending", // changed to pending to match typical SLA scenario
  },
  {
    id: "ORD-1002",
    guestName: "Sarah Johnson",
    roomNumber: "312",
    service: "Housekeeping",
    quantity: 1,
    amount: 0,
    specialRequest: "Please clean the room after 2 PM.",
    orderTime: getRelativeTime(120),
    status: "In Progress",
    paymentStatus: "Pending",
  },
  {
    id: "ORD-1003",
    guestName: "Michael Tan",
    roomNumber: "105",
    service: "Laundry",
    quantity: 3,
    amount: 25,
    specialRequest: "Express service requested.",
    orderTime: getRelativeTime(340),
    status: "Completed",
    paymentStatus: "Paid",
  },
  {
    id: "ORD-1004",
    guestName: "Emma Wilson",
    roomNumber: "408",
    service: "Extra Bed",
    quantity: 1,
    amount: 30,
    specialRequest: "",
    orderTime: getRelativeTime(5), // 5 mins ago (New, not breached yet)
    status: "New",
    paymentStatus: "Pending",
  },
  {
    id: "ORD-1005",
    guestName: "David Lee",
    roomNumber: "201",
    service: "Spa & Massage",
    quantity: 1,
    amount: 75,
    specialRequest: "Preferred time: 7 PM.",
    orderTime: getRelativeTime(1440),
    status: "Cancelled",
    paymentStatus: "Failed",
  },
  {
    id: "ORD-1006",
    guestName: "Eleanor Rigby",
    roomNumber: "402",
    service: "Room Service",
    quantity: 1,
    amount: 25,
    specialRequest: "No onions.",
    orderTime: getRelativeTime(10),
    status: "Acknowledged",
    paymentStatus: "Pending",
  },
];
