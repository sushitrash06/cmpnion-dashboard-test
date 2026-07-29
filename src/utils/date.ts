import { format } from "date-fns";

export const formatTime = (dateStr: string | Date | number) => format(new Date(dateStr), "HH:mm");
export const formatDate = (dateStr: string | Date | number) => format(new Date(dateStr), "MMM d, yyyy");
export const formatDateTime = (dateStr: string | Date | number) => format(new Date(dateStr), "MMM d, yyyy 'at' h:mm a");
export const formatInputDate = (dateStr: string | Date | number) => format(new Date(dateStr), "yyyy-MM-dd");
