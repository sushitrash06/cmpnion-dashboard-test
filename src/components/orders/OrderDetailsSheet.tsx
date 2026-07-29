import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../ui/sheet";
import { Button } from "../ui/button";
import type { Order, OrderStatus } from "../../types/order";
import { format } from "date-fns";
import { useSearchParams } from "react-router-dom";
import React from "react";
import { StatusBadge } from "../shared/StatusBadge";
import { ORDER_STATUS_CONFIG, PAYMENT_STATUS_CONFIG } from "../../constants";

interface OrderDetailsSheetProps {
  order: Order | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onStatusChange: (id: string, status: OrderStatus) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function OrderDetailsSheet({
  order,
  isOpen,
  onOpenChange,
  onStatusChange,
  onEdit,
  onDelete
}: OrderDetailsSheetProps) {
  const [searchParams, setSearchParams] = useSearchParams();

  return (
    <Sheet open={isOpen} onOpenChange={(open) => {
      onOpenChange(open);
      if (!open && searchParams.has("orderId")) {
        const params = new URLSearchParams(searchParams);
        params.delete("orderId");
        setSearchParams(params, { replace: true });
      }
    }}>
      <SheetContent className="sm:max-w-md overflow-y-auto">
        <SheetHeader className="mb-6">
          <SheetTitle className="text-2xl">{order?.id}</SheetTitle>
          <SheetDescription>
            Received {order ? format(new Date(order.orderTime), "MMM d, yyyy 'at' h:mm a") : ''}
          </SheetDescription>
        </SheetHeader>

        {order && (
          <div className="space-y-8 p-8">
            {/* Status Section */}
            <div className="flex items-center justify-between p-4 bg-muted/40 rounded-lg border">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Status</p>
                <StatusBadge config={ORDER_STATUS_CONFIG[order.status]} />
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Payment</p>
                <StatusBadge config={PAYMENT_STATUS_CONFIG[order.paymentStatus]} />
              </div>
            </div>

            {/* Guest Details */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground border-b pb-2 flex justify-between">
                Guest Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Guest Name</p>
                  <p className="font-medium">{order.guestName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Room Number</p>
                  <p className="font-medium">{order.roomNumber}</p>
                </div>
              </div>
            </div>

            {/* Order Details */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground border-b pb-2 flex justify-between">
                Request Details
                <button className="text-primary hover:underline lowercase" onClick={onEdit}>edit</button>
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Service</p>
                  <p className="font-medium">{order.service}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Quantity</p>
                  <p className="font-medium">{order.quantity}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total Amount</p>
                  <p className="font-medium">${order.amount.toFixed(2)}</p>
                </div>
              </div>
              {order.specialRequest && (
                <div className="mt-4">
                  <p className="text-xs text-muted-foreground mb-1">Special Request / Notes</p>
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-md text-sm">
                    {order.specialRequest}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-6 border-t">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Actions</h3>
              <div className="flex flex-col gap-2">
                {order.status === "Pending Approval" && (
                  <div className="flex gap-2">
                    <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => onStatusChange(order.id, "New")}>Approve</Button>
                    <Button className="flex-1" variant="destructive" onClick={() => onStatusChange(order.id, "Cancelled")}>Reject</Button>
                  </div>
                )}
                {order.status === "New" && (
                  <Button onClick={() => onStatusChange(order.id, "Acknowledged")}>Acknowledge Order</Button>
                )}
                {(order.status === "New" || order.status === "Acknowledged") && (
                  <Button onClick={() => onStatusChange(order.id, "In Progress")} variant="default" className="bg-purple-600 hover:bg-purple-700">Start Progress</Button>
                )}
                {(order.status === "Acknowledged" || order.status === "In Progress") && (
                  <Button onClick={() => onStatusChange(order.id, "Completed")} variant="default" className="bg-green-600 hover:bg-green-700">Mark Completed</Button>
                )}

                {order.status !== "Completed" && order.status !== "Cancelled" && (
                  <Button
                    variant="outline"
                    className="text-destructive hover:bg-destructive/10 border-destructive/20"
                    onClick={onDelete}
                  >
                    Cancel Order
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
