import { useState, useEffect } from "react";
import { 
  useOrders, useUpdateOrder, useCancelOrder, 
  useCreateOrder, useUpdateOrderDetails, useDeleteOrder 
} from "../hooks/useOrders";
import type { Order, OrderStatus, ServiceType } from "../types/order";
import { formatDistanceToNow, format } from "date-fns";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "../components/ui/table";
import { Input } from "../components/ui/input";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "../components/ui/select";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { 
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger 
} from "../components/ui/dropdown-menu";
import { 
  Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle 
} from "../components/ui/sheet";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle
} from "../components/ui/dialog";
import { MoreHorizontal, Search, FileDown, Plus, Filter, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "../components/ui/skeleton";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "react-router-dom";
import { trackEvent } from "../utils/analytics";

const orderSchema = z.object({
  guestName: z.string().min(1, "Guest name is required"),
  roomNumber: z.string().min(1, "Room number is required"),
  service: z.enum(["Room Service", "Housekeeping", "Laundry", "Extra Bed", "Spa & Massage"] as const),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  amount: z.number().min(0, "Amount must be positive"),
  specialRequest: z.string().optional(),
});

type OrderFormValues = z.infer<typeof orderSchema>;

export function OrderManagement() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "All">((searchParams.get("status") as OrderStatus) || "All");
  const [serviceFilter, setServiceFilter] = useState<ServiceType | "All Services">((searchParams.get("service") as ServiceType) || "All Services");
  const [sortOrder, setSortOrder] = useState<"Newest First" | "Oldest First">((searchParams.get("sort") as any) || "Newest First");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const targetOrderId = searchParams.get("orderId");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (search) params.set("search", search);
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (serviceFilter !== "All Services") params.set("service", serviceFilter);
    if (sortOrder !== "Newest First") params.set("sort", sortOrder);
    if (page > 1) params.set("page", page.toString());
    setSearchParams(params, { replace: true });
  }, [search, statusFilter, serviceFilter, sortOrder, page]);

  useEffect(() => {
    if (targetOrderId && !selectedOrder) {
      import("../api/orderApi").then(({ orderApi }) => {
        orderApi.getOrderById(targetOrderId).then(order => {
          if (order) setSelectedOrder(order);
        });
      });
    }
  }, [targetOrderId]);

  const handleFilterChange = (setter: any, value: any) => {
    setter(value);
    setPage(1);
  };

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const { data: paginatedData, isLoading } = useOrders(
    { search, status: statusFilter, service: serviceFilter, sort: sortOrder },
    page,
    10
  );

  const orders = paginatedData?.data;
  const totalPages = paginatedData?.totalPages || 1;
  const totalItems = paginatedData?.totalItems || 0;

  const { mutate: updateOrder } = useUpdateOrder();
  const { mutate: cancelOrder } = useCancelOrder();
  const { mutate: createOrder, isPending: isCreating } = useCreateOrder();
  const { mutate: updateOrderDetails, isPending: isUpdating } = useUpdateOrderDetails();
  const { mutate: deleteOrder, isPending: isDeleting } = useDeleteOrder();

  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      guestName: "", roomNumber: "", service: "Room Service", quantity: 1, amount: 0, specialRequest: ""
    }
  });

  const editForm = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema)
  });

  const openEditModal = (order: Order) => {
    setSelectedOrder(order);
    editForm.reset({
      guestName: order.guestName,
      roomNumber: order.roomNumber,
      service: order.service,
      quantity: order.quantity,
      amount: order.amount,
      specialRequest: order.specialRequest || ""
    });
    setIsEditOpen(true);
  };

  const onSubmitCreate = (data: OrderFormValues) => {
    createOrder(data, {
      onSuccess: (newOrder) => {
        toast.success("Order created successfully");
        setIsCreateOpen(false);
        form.reset();
        trackEvent("Order Created", { service: newOrder.service, room: newOrder.roomNumber });
      },
      onError: () => toast.error("Failed to create order")
    });
  };

  const onSubmitEdit = (data: OrderFormValues) => {
    if (!selectedOrder) return;
    updateOrderDetails({ id: selectedOrder.id, details: data }, {
      onSuccess: () => {
        toast.success("Order updated successfully");
        setIsEditOpen(false);
        if (selectedOrder.id) {
          setSelectedOrder({ ...selectedOrder, ...data });
        }
        trackEvent("Order Edited", { id: selectedOrder.id });
      },
      onError: () => toast.error("Failed to update order")
    });
  };

  const handleConfirmDelete = () => {
    if (!selectedOrder) return;
    deleteOrder(selectedOrder.id, {
      onSuccess: () => {
        toast.success("Order deleted permanently");
        setIsDeleteOpen(false);
        trackEvent("Order Deleted", { id: selectedOrder.id });
        setSelectedOrder(null);
      },
      onError: () => toast.error("Failed to delete order")
    });
  };

  const handleUpdateStatus = (id: string, status: OrderStatus) => {
    updateOrder({ id, status }, {
      onSuccess: () => {
        toast.success(`Order ${id} marked as ${status}`);
        if (selectedOrder?.id === id) {
          setSelectedOrder({ ...selectedOrder, status });
        }
        trackEvent("Status Updated", { id, status });
      },
      onError: () => toast.error("Failed to update order")
    });
  };

  const handleCancelOrder = (id: string) => {
    cancelOrder(id, {
      onSuccess: () => {
        toast.success(`Order ${id} has been cancelled`);
        if (selectedOrder?.id === id) {
          setSelectedOrder({ ...selectedOrder, status: "Cancelled" });
        }
        trackEvent("Order Cancelled", { id });
      },
      onError: (err: any) => toast.error(err.message || "Failed to cancel order")
    });
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case "New": return <Badge variant="outline" className="text-blue-600 bg-blue-50 border-blue-200">NEW</Badge>;
      case "Acknowledged": return <Badge variant="outline" className="text-orange-600 bg-orange-50 border-orange-200">ACKNOWLEDGED</Badge>;
      case "In Progress": return <Badge variant="outline" className="text-purple-600 bg-purple-50 border-purple-200">IN PROGRESS</Badge>;
      case "Completed": return <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">COMPLETED</Badge>;
      case "Cancelled": return <Badge variant="outline" className="text-gray-500 bg-gray-50 border-gray-200">CANCELLED</Badge>;
      case "Pending Approval": return <Badge variant="outline" className="text-amber-600 bg-amber-50 border-amber-200">PENDING APPROVAL</Badge>;
    }
  };

  const getPaymentStatus = (status: string) => {
    switch (status) {
      case "Paid": return <span className="text-emerald-600 font-medium">Paid</span>;
      case "Pending": return <span className="text-muted-foreground font-medium">Pending</span>;
      case "Failed": return <span className="text-destructive font-medium">Failed Payment</span>;
    }
  };

  const isSlaBreached = (order: Order) => {
    if (order.status !== "New") return false;
    const orderTime = new Date(order.orderTime).getTime();
    return (new Date().getTime() - orderTime) > 15 * 60 * 1000;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Order Management</h1>
          <p className="text-muted-foreground">Live feed of active and historical service requests.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline"><FileDown className="mr-2 h-4 w-4" /> Export</Button>
          <Button onClick={() => setIsCreateOpen(true)}><Plus className="mr-2 h-4 w-4" /> Create New Order</Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-card p-2 rounded-lg border shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by Guest, Room, or ID..."
              className="pl-9 bg-muted/50"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>

          <Select value={serviceFilter} onValueChange={(v) => handleFilterChange(setServiceFilter, v)}>
            <SelectTrigger className="w-[160px] bg-muted/50">
              <SelectValue placeholder="Service Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All Services">All Services</SelectItem>
              <SelectItem value="Room Service">Room Service</SelectItem>
              <SelectItem value="Housekeeping">Housekeeping</SelectItem>
              <SelectItem value="Laundry">Laundry</SelectItem>
              <SelectItem value="Extra Bed">Extra Bed</SelectItem>
              <SelectItem value="Spa & Massage">Spa & Massage</SelectItem>
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(v) => handleFilterChange(setStatusFilter, v)}>
            <SelectTrigger className="w-[160px] bg-muted/50">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Status" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="New">New</SelectItem>
              <SelectItem value="Pending Approval">Pending Approval</SelectItem>
              <SelectItem value="Acknowledged">Acknowledged</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <Select value={sortOrder} onValueChange={(v) => handleFilterChange(setSortOrder, v)}>
            <SelectTrigger className="w-[150px] bg-muted/50">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Sort by" />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Newest First">Newest First</SelectItem>
              <SelectItem value="Oldest First">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-card border rounded-lg shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-[120px]">ORDER ID</TableHead>
              <TableHead>GUEST & ROOM</TableHead>
              <TableHead>SERVICE</TableHead>
              <TableHead>QTY</TableHead>
              <TableHead>ORDER TIME</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead>PAYMENT</TableHead>
              <TableHead className="text-right">ACTION</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 8 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-6 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : orders && orders.length > 0 ? (
              orders?.map((order) => {
                const breached = isSlaBreached(order);
                return (
                  <TableRow
                    key={order.id}
                    className={`cursor-pointer hover:bg-muted/50 transition-colors ${breached ? 'bg-red-50/30' : ''}`}
                    onClick={() => setSelectedOrder(order)}
                  >
                    <TableCell className="font-semibold text-foreground/80">{order.id}</TableCell>
                    <TableCell>
                      <div className="font-semibold text-foreground">{order.guestName}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">Room {order.roomNumber}</div>
                    </TableCell>
                    <TableCell className="font-medium text-foreground/80">{order.service}</TableCell>
                    <TableCell>{order.quantity}</TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground/80">{format(new Date(order.orderTime), "h:mm a")}</div>
                      {breached ? (
                        <div className="text-[11px] font-bold text-destructive mt-0.5">
                          {formatDistanceToNow(new Date(order.orderTime))} ELAPSED
                        </div>
                      ) : (
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          {formatDistanceToNow(new Date(order.orderTime))} ago
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {breached ? (
                        <Badge variant="destructive" className="bg-destructive text-destructive-foreground">
                          CRITICAL SLA
                        </Badge>
                      ) : getStatusBadge(order.status)}
                    </TableCell>
                    <TableCell>{getPaymentStatus(order.paymentStatus)}</TableCell>
                    <TableCell className="text-right" onClick={e => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => setSelectedOrder(order)}>View Details</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEditModal(order)}>Edit Details</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {order.status === "Pending Approval" && (
                            <>
                              <DropdownMenuItem className="text-green-600" onClick={() => handleUpdateStatus(order.id, "New")}>
                                Approve Request
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-destructive" onClick={() => handleUpdateStatus(order.id, "Cancelled")}>
                                Reject Request
                              </DropdownMenuItem>
                            </>
                          )}
                          {order.status === "New" && (
                            <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, "Acknowledged")}>
                              Acknowledge
                            </DropdownMenuItem>
                          )}
                          {(order.status === "New" || order.status === "Acknowledged") && (
                            <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, "In Progress")}>
                              Start Progress
                            </DropdownMenuItem>
                          )}
                          {(order.status === "Acknowledged" || order.status === "In Progress") && (
                            <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, "Completed")}>
                              Mark Completed
                            </DropdownMenuItem>
                          )}
                          {order.status !== "Completed" && order.status !== "Cancelled" && (
                            <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive" onClick={() => {
                              if (confirm("Are you sure you want to cancel this order?")) {
                                handleCancelOrder(order.id);
                              }
                            }}>
                              Cancel Order
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive focus:bg-destructive/10 focus:text-destructive" onClick={() => {
                            setSelectedOrder(order);
                            setIsDeleteOpen(true);
                          }}>
                            Delete Permanently
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                  No orders found matching your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {!isLoading && (
          <div className="flex items-center justify-between p-4 border-t bg-muted/10">
            <div className="text-sm text-muted-foreground">
              Showing <span className="font-medium text-foreground">{(page - 1) * 10 + 1}</span> to <span className="font-medium text-foreground">{Math.min(page * 10, totalItems)}</span> of <span className="font-medium text-foreground">{totalItems}</span> orders
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Previous
              </Button>
              <div className="text-sm font-medium px-2">
                Page {page} of {totalPages}
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Order Details Sheet */}
      <Sheet open={!!selectedOrder && !isEditOpen && !isDeleteOpen} onOpenChange={(open) => {
        if (!open) {
          setSelectedOrder(null);
          if (searchParams.has("orderId")) {
            const params = new URLSearchParams(searchParams);
            params.delete("orderId");
            setSearchParams(params, { replace: true });
          }
        }
      }}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          <SheetHeader className="mb-6">
            <SheetTitle className="text-2xl">{selectedOrder?.id}</SheetTitle>
            <SheetDescription>
              Received {selectedOrder ? format(new Date(selectedOrder.orderTime), "MMM d, yyyy 'at' h:mm a") : ''}
            </SheetDescription>
          </SheetHeader>

          {selectedOrder && (
            <div className="space-y-8">
              {/* Status Section */}
              <div className="flex items-center justify-between p-4 bg-muted/40 rounded-lg border">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Status</p>
                  {getStatusBadge(selectedOrder.status)}
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Payment</p>
                  {getPaymentStatus(selectedOrder.paymentStatus)}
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
                    <p className="font-medium">{selectedOrder.guestName}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Room Number</p>
                    <p className="font-medium">{selectedOrder.roomNumber}</p>
                  </div>
                </div>
              </div>

              {/* Order Details */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground border-b pb-2 flex justify-between">
                  Request Details
                  <button className="text-primary hover:underline lowercase" onClick={() => openEditModal(selectedOrder)}>edit</button>
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Service</p>
                    <p className="font-medium">{selectedOrder.service}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Quantity</p>
                    <p className="font-medium">{selectedOrder.quantity}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Amount</p>
                    <p className="font-medium">${selectedOrder.amount.toFixed(2)}</p>
                  </div>
                </div>
                {selectedOrder.specialRequest && (
                  <div className="mt-4">
                    <p className="text-xs text-muted-foreground mb-1">Special Request / Notes</p>
                    <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-md text-sm">
                      {selectedOrder.specialRequest}
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-6 border-t">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Actions</h3>
                <div className="flex flex-col gap-2">
                  {selectedOrder.status === "Pending Approval" && (
                    <div className="flex gap-2">
                      <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => handleUpdateStatus(selectedOrder.id, "New")}>Approve</Button>
                      <Button className="flex-1" variant="destructive" onClick={() => handleUpdateStatus(selectedOrder.id, "Cancelled")}>Reject</Button>
                    </div>
                  )}
                  {selectedOrder.status === "New" && (
                    <Button onClick={() => handleUpdateStatus(selectedOrder.id, "Acknowledged")}>Acknowledge Order</Button>
                  )}
                  {(selectedOrder.status === "New" || selectedOrder.status === "Acknowledged") && (
                    <Button onClick={() => handleUpdateStatus(selectedOrder.id, "In Progress")} variant="default" className="bg-purple-600 hover:bg-purple-700">Start Progress</Button>
                  )}
                  {(selectedOrder.status === "Acknowledged" || selectedOrder.status === "In Progress") && (
                    <Button onClick={() => handleUpdateStatus(selectedOrder.id, "Completed")} variant="default" className="bg-green-600 hover:bg-green-700">Mark Completed</Button>
                  )}

                  {selectedOrder.status !== "Completed" && selectedOrder.status !== "Cancelled" && (
                    <Button
                      variant="outline"
                      className="text-destructive hover:bg-destructive/10 border-destructive/20"
                      onClick={() => {
                        if (confirm("Are you sure you want to cancel this order?")) {
                          handleCancelOrder(selectedOrder.id);
                        }
                      }}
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

      {/* Create Order Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Create New Order</DialogTitle>
            <DialogDescription>
              Submit a new service request for a guest.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmitCreate)} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Guest Name</label>
                <Input {...form.register("guestName")} placeholder="John Doe" />
                {form.formState.errors.guestName && <p className="text-xs text-destructive">{form.formState.errors.guestName.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Room Number</label>
                <Input {...form.register("roomNumber")} placeholder="e.g. 101" />
                {form.formState.errors.roomNumber && <p className="text-xs text-destructive">{form.formState.errors.roomNumber.message}</p>}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Service Type</label>
              <Select onValueChange={(val: any) => form.setValue("service", val)} defaultValue={form.getValues("service")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Room Service">Room Service</SelectItem>
                  <SelectItem value="Housekeeping">Housekeeping</SelectItem>
                  <SelectItem value="Laundry">Laundry</SelectItem>
                  <SelectItem value="Extra Bed">Extra Bed</SelectItem>
                  <SelectItem value="Spa & Massage">Spa & Massage</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Quantity</label>
                <Input type="number" {...form.register("quantity", { valueAsNumber: true })} min={1} />
                {form.formState.errors.quantity && <p className="text-xs text-destructive">{form.formState.errors.quantity.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Amount ($)</label>
                <Input type="number" step="0.01" {...form.register("amount", { valueAsNumber: true })} min={0} />
                {form.formState.errors.amount && <p className="text-xs text-destructive">{form.formState.errors.amount.message}</p>}
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Special Request (Optional)</label>
              <Input {...form.register("specialRequest")} placeholder="Any specific instructions..." />
            </div>

            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isCreating}>{isCreating ? "Creating..." : "Create Order"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Order Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
            <DialogDescription>
              Update request details for {selectedOrder?.id}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(onSubmitEdit)} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Guest Name</label>
                <Input {...editForm.register("guestName")} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Room Number</label>
                <Input {...editForm.register("roomNumber")} />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Service Type</label>
              <Select onValueChange={(val: any) => editForm.setValue("service", val)} defaultValue={editForm.getValues("service")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Room Service">Room Service</SelectItem>
                  <SelectItem value="Housekeeping">Housekeeping</SelectItem>
                  <SelectItem value="Laundry">Laundry</SelectItem>
                  <SelectItem value="Extra Bed">Extra Bed</SelectItem>
                  <SelectItem value="Spa & Massage">Spa & Massage</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Quantity</label>
                <Input type="number" {...editForm.register("quantity", { valueAsNumber: true })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Amount ($)</label>
                <Input type="number" step="0.01" {...editForm.register("amount", { valueAsNumber: true })} />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Special Request (Optional)</label>
              <Input {...editForm.register("specialRequest")} />
            </div>

            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isUpdating}>{isUpdating ? "Saving..." : "Save Changes"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Order Permanently</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete order <strong>{selectedOrder?.id}</strong>? 
              This action cannot be undone. Consider cancelling the order instead if you want to keep a record.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setIsDeleteOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirmDelete} disabled={isDeleting}>
              {isDeleting ? "Deleting..." : "Delete Permanently"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
