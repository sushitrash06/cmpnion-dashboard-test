import type { Guest } from "../types/guest";

const getRelativeDay = (daysOffset: number) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date.toISOString();
};

export const initialMockGuests: Guest[] = [
  {
    id: "GST-001",
    name: "John Smith",
    email: "john.smith@example.com",
    phone: "+1 555-0101",
    roomNumber: "204",
    checkInDate: getRelativeDay(-2),
    checkOutDate: getRelativeDay(1),
    status: "Checked In",
  },
  {
    id: "GST-002",
    name: "Sarah Johnson",
    email: "sarah.j@example.com",
    phone: "+1 555-0102",
    roomNumber: "312",
    checkInDate: getRelativeDay(-1),
    checkOutDate: getRelativeDay(2),
    status: "Checked In",
  },
  {
    id: "GST-003",
    name: "Michael Tan",
    email: "mtan@example.com",
    phone: "+1 555-0103",
    roomNumber: "105",
    checkInDate: getRelativeDay(-5),
    checkOutDate: getRelativeDay(-1),
    status: "Checked Out",
  },
  {
    id: "GST-004",
    name: "Emma Wilson",
    email: "emma.wilson@example.com",
    phone: "+1 555-0104",
    roomNumber: "408",
    checkInDate: getRelativeDay(0),
    checkOutDate: getRelativeDay(4),
    status: "Checked In",
  },
  {
    id: "GST-005",
    name: "David Lee",
    email: "d.lee@example.com",
    phone: "+1 555-0105",
    roomNumber: "201",
    checkInDate: getRelativeDay(2),
    checkOutDate: getRelativeDay(5),
    status: "Reserved",
  },
  {
    id: "GST-006",
    name: "Eleanor Rigby",
    email: "erigby@example.com",
    phone: "+1 555-0106",
    roomNumber: "402",
    checkInDate: getRelativeDay(-1),
    checkOutDate: getRelativeDay(3),
    status: "Checked In",
  },
];
