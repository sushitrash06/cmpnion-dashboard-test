import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { Button } from "../ui/button";
import { AlertTriangle, MoreHorizontal, Clock } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { formatTime } from "../../utils/date";
import { formatDistanceToNow } from "date-fns";
import type { Order, OrderStatus } from "../../types/order";
import React from "react";
import { StatusBadge } from "../shared/StatusBadge";
import { TableSkeleton } from "../shared/TableSkeleton";
import { ORDER_STATUS_CONFIG, PAYMENT_STATUS_CONFIG } from "../../constants";
import { isSlaBreached } from "../../utils/order";

interface OrderTableProps {
  orders: Order[] | undefined;
  isLoading: boolean;
  onRowClick: (order: Order) => void;
  onEditClick: (order: Order) => void;
  onDeleteClick: (order: Order) => void;
  onStatusChange: (id: string, status: OrderStatus) => void;
  isError?: boolean;
  error?: Error | null;
  refetch?: () => void;
}

export const OrderTable = React.memo(function OrderTable({
  orders,
  isLoading,
  onRowClick,
  onEditClick,
  onDeleteClick,
  onStatusChange,
  isError,
  error,
  refetch
}: OrderTableProps) {
  return (
    <div className="bg-card border rounded-lg shadow-sm w-full overflow-hidden">
      <div className="overflow-x-auto">
        <Table className="w-full min-w-[700px]">
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-[100px]">ID</TableHead>
              <TableHead>GUEST & ROOM</TableHead>
              <TableHead>REQUEST</TableHead>
              <TableHead>TIME</TableHead>
              <TableHead>PAYMENT</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className="text-right">ACTION</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableSkeleton columns={7} rows={5} />
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={7} className="h-48 text-center">
                  <div className="flex flex-col items-center justify-center space-y-3">
                    <AlertTriangle className="h-8 w-8 text-destructive" />
                    <p className="text-sm font-semibold text-foreground">Unable to load orders. Please try again.</p>
                    <p className="text-xs text-muted-foreground">{error?.message || "An unexpected error occurred."}</p>
                    {refetch && (
                      <Button variant="outline" size="sm" onClick={() => refetch()} className="mt-2">
                        Retry Request
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ) : orders && orders.length > 0 ? (
              orders?.map((order) => {
                const breached = isSlaBreached(order);
                return (
                  <TableRow
                    key={order.id}
                    className={`hover:bg-muted/50 transition-colors cursor-pointer ${breached ? 'bg-rose-50/50' : ''}`}
                    onClick={() => onRowClick(order)}
                  >
                    <TableCell className="font-semibold text-foreground/80">{order.id}</TableCell>
                    <TableCell>
                      <div className="font-semibold text-foreground">{order.guestName}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">Room {order.roomNumber}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground/80">{order.service} {order.quantity > 1 && `(x${order.quantity})`}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 line-clamp-1 max-w-[200px]">
                        {order.specialRequest || "-"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium">{formatTime(order.orderTime)}</span>
                        <div className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(order.orderTime))} ago
                        </div>
                        {breached && (
                          <span className="text-[10px] font-extrabold text-rose-600 flex items-center mt-1 uppercase tracking-wider">
                            <AlertTriangle className="h-3 w-3 mr-1" /> SLA Breach
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge config={PAYMENT_STATUS_CONFIG[order.paymentStatus]} />
                    </TableCell>
                    <TableCell>
                      <StatusBadge config={ORDER_STATUS_CONFIG[order.status]} />
                    </TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px]">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => onRowClick(order)}>
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onEditClick(order)}>
                            Edit Request
                          </DropdownMenuItem>
  
                          {order.status !== "Cancelled" && order.status !== "Completed" && (
                            <>
                              <DropdownMenuSeparator />
                              <DropdownMenuLabel>Update Status</DropdownMenuLabel>
                              {order.status === "New" && (
                                <DropdownMenuItem onClick={() => onStatusChange(order.id, "Acknowledged")}>
                                  Acknowledge
                                </DropdownMenuItem>
                              )}
                              {(order.status === "New" || order.status === "Acknowledged") && (
                                <DropdownMenuItem onClick={() => onStatusChange(order.id, "In Progress")}>
                                  Start Progress
                                </DropdownMenuItem>
                              )}
                              {order.status === "In Progress" && (
                                <DropdownMenuItem onClick={() => onStatusChange(order.id, "Completed")}>
                                  Mark Completed
                                </DropdownMenuItem>
                              )}
                            </>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:bg-destructive/10 focus:text-destructive"
                            onClick={() => onDeleteClick(order)}
                          >
                            Cancel Order
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  No orders found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
});
