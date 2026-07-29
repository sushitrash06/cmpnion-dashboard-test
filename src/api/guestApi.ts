import { initialMockGuests } from "../data/mockGuests";
import type { Guest, GuestStatus } from "../types/guest";
import type { PaginatedResponse } from "../types/order";

let guests: Guest[] = [...initialMockGuests];

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const guestApi = {
  getGuests: async (
    filters?: { search?: string, status?: GuestStatus | "All" },
    page: number = 1,
    limit: number = 10
  ): Promise<PaginatedResponse<Guest>> => {
    await delay(600);

    let result = [...guests];

    if (filters) {
      if (filters.status && filters.status !== "All") {
        result = result.filter(g => g.status === filters.status);
      }
      if (filters.search) {
        const query = filters.search.toLowerCase();
        result = result.filter(g =>
          g.name.toLowerCase().includes(query) ||
          g.id.toLowerCase().includes(query) ||
          g.roomNumber.toLowerCase().includes(query) ||
          g.email.toLowerCase().includes(query)
        );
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

  createGuest: async (guestData: Omit<Guest, "id">): Promise<Guest> => {
    await delay(500);
    const newId = `GST-${String(guests.length + 1).padStart(3, '0')}`;
    const newGuest = { ...guestData, id: newId };
    guests = [newGuest, ...guests];
    return newGuest;
  },

  updateGuest: async (id: string, guestData: Partial<Omit<Guest, "id">>): Promise<Guest> => {
    await delay(500);
    const index = guests.findIndex(g => g.id === id);
    if (index === -1) throw new Error("Guest not found");

    guests[index] = { ...guests[index], ...guestData };
    return guests[index];
  },

  deleteGuest: async (id: string): Promise<void> => {
    await delay(500);
    guests = guests.filter(g => g.id !== id);
  }
};
