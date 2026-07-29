import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Button } from "../ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { MoreHorizontal, AlertTriangle } from "lucide-react";
import { formatDate } from "../../utils/date";
import type { Guest, GuestStatus } from "../../types/guest";
import { TableSkeleton } from "../shared/TableSkeleton";
import { StatusBadge } from "../shared/StatusBadge";
import { GUEST_STATUS_CONFIG } from "../../constants";
import React from "react";

interface GuestTableProps {
  guests: Guest[] | undefined;
  isLoading: boolean;
  openEditModal: (guest: Guest) => void;
  openDeleteModal: (guest: Guest) => void;
  updateGuestStatus: (id: string, status: GuestStatus) => void;
  isError?: boolean;
  error?: Error | null;
  refetch?: () => void;
}

export const GuestTable = React.memo(function GuestTable({
  guests,
  isLoading,
  openEditModal,
  openDeleteModal,
  updateGuestStatus,
  isError,
  error,
  refetch
}: GuestTableProps) {
  return (
    <div className="bg-card border rounded-lg shadow-sm w-full overflow-hidden">
      <div className="overflow-x-auto">
        <Table className="w-full min-w-[700px]">
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-[120px]">GUEST ID</TableHead>
              <TableHead>NAME & CONTACT</TableHead>
              <TableHead>ROOM</TableHead>
              <TableHead>DATES</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className="text-right">ACTION</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={6} rows={5} />
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <AlertTriangle className="h-8 w-8 text-destructive" />
                    <p className="text-sm font-semibold text-foreground">Unable to load guests. Please try again.</p>
                    <p className="text-xs text-muted-foreground">{error?.message || "An unexpected error occurred."}</p>
                    {refetch && (
                      <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-2">
                        Retry Request
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : guests?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  No guests found matching your filters.
                </TableCell>
              </TableRow>
            ) : (
              guests?.map((guest) => (
                <TableRow key={guest.id} className="hover:bg-muted/50 transition-colors">
                  <TableCell className="font-semibold text-foreground/80">{guest.id}</TableCell>
                  <TableCell>
                    <div className="font-semibold text-foreground">{guest.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{guest.email} • {guest.phone}</div>
                  </TableCell>
                  <TableCell className="font-medium text-foreground/80">{guest.roomNumber}</TableCell>
                  <TableCell>
                    <div className="text-sm font-medium">In: {formatDate(guest.checkInDate)}</div>
                    <div className="text-xs text-muted-foreground">Out: {formatDate(guest.checkOutDate)}</div>
                  </TableCell>
                  <TableCell>
                    <StatusBadge config={GUEST_STATUS_CONFIG[guest.status]} />
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => openEditModal(guest)}>Edit Details</DropdownMenuItem>
                        {guest.status === "Reserved" && (
                          <DropdownMenuItem onClick={() => updateGuestStatus(guest.id, "Checked In")}>
                            Check In
                          </DropdownMenuItem>
                        )}
                        {guest.status === "Checked In" && (
                          <DropdownMenuItem onClick={() => updateGuestStatus(guest.id, "Checked Out")}>
                            Check Out
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                          onClick={() => openDeleteModal(guest)}
                        >
                          Delete Guest
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
});
