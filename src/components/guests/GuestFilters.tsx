import { Search, Filter } from "lucide-react";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { GUEST_STATUSES } from "../../constants";
import type { GuestStatus } from "../../types/guest";

interface GuestFiltersProps {
  filters: {
    search: string;
    status: string;
  };
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onStatusChange: (val: GuestStatus | "All") => void;
}

export function GuestFilters({ filters, onSearchChange, onStatusChange }: GuestFiltersProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-card p-4 rounded-lg border shadow-sm w-full">
      <div className="flex flex-col sm:flex-row flex-1 w-full gap-4 items-start sm:items-center">
        <div className="relative w-full sm:max-w-xs md:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search guests by name or room..."
            className="pl-9 h-9 w-full bg-background"
            value={filters.search}
            onChange={onSearchChange}
          />
        </div>
        <div className="flex w-full sm:w-auto items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground hidden sm:block" />
          <Select value={filters.status} onValueChange={onStatusChange}>
            <SelectTrigger className="w-full sm:w-[180px] h-9 bg-background">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              {GUEST_STATUSES.map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
