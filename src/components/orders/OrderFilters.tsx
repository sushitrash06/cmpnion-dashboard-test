import { Search, Filter } from "lucide-react";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { SERVICE_TYPES, ORDER_STATUSES } from "../../constants";
import type { OrderStatus, ServiceType } from "../../types/order";

interface OrderFiltersProps {
  filters: {
    search: string;
    status: string;
    service: string;
    sort: string;
  };
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStatusChange: (val: OrderStatus | "All") => void;
  onServiceChange: (val: ServiceType | "All Services") => void;
  onSortChange: (val: "Newest First" | "Oldest First") => void;
}

export function OrderFilters({
  filters,
  onSearchChange,
  onStatusChange,
  onServiceChange,
  onSortChange
}: OrderFiltersProps) {
  return (
    <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between bg-card p-4 rounded-lg border shadow-sm w-full">
      <div className="flex flex-col sm:flex-row flex-1 w-full gap-4 items-start sm:items-center">
        <div className="relative w-full sm:max-w-xs md:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by guest, room, or ID..." 
            className="pl-9 h-9 w-full bg-background"
            value={filters.search}
            onChange={onSearchChange}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground hidden sm:block" />
          <Select value={filters.status} onValueChange={onStatusChange}>
            <SelectTrigger className="w-full sm:w-[140px] h-9 bg-background flex-1 sm:flex-none">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              {ORDER_STATUSES.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filters.service} onValueChange={onServiceChange}>
            <SelectTrigger className="w-full sm:w-[160px] h-9 bg-background flex-1 sm:flex-none">
              <SelectValue placeholder="All Services" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Services">All Services</SelectItem>
              {SERVICE_TYPES.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <Select value={filters.sort} onValueChange={onSortChange}>
        <SelectTrigger className="w-[140px] h-9 bg-background">
          <SelectValue placeholder="Sort By" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Newest First">Newest First</SelectItem>
          <SelectItem value="Oldest First">Oldest First</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
