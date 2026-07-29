import { useState, useCallback, useMemo } from "react";
import { Plus, Search, Filter } from "lucide-react";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { useOrders, useUpdateOrderStatus, useDeleteOrder, useCreateOrder, useUpdateOrder } from "../hooks/useOrders";
import type { Order, OrderStatus, ServiceType, OrderFormValues } from "../types/order";
import { orderSchema } from "../types/order";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { OrderTable } from "../components/orders/OrderTable";
import { OrderDetailsSheet } from "../components/orders/OrderDetailsSheet";
import { CreateOrderDialog } from "../components/orders/CreateOrderDialog";
import { EditOrderDialog } from "../components/orders/EditOrderDialog";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { PageHeader } from "../components/shared/PageHeader";
import { Pagination } from "../components/shared/Pagination";
import { useUrlFilters } from "../hooks/useUrlFilters";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { orderApi } from "../api/orderApi";
import { SERVICE_TYPES, ORDER_STATUSES } from "../constants";

export function OrderManagement() {
  const { filters, setFilter } = useUrlFilters({
    search: "",
    status: "All" as OrderStatus | "All",
    service: "All Services" as ServiceType | "All Services",
    sort: "Newest First" as "Newest First" | "Oldest First",
    page: 1,
  });

  const debouncedSearch = useDebouncedValue(filters.search, 300);

  // Queries & Mutations
  const { data, isLoading } = useOrders({
    ...filters,
    search: debouncedSearch,
  });
  
  const { mutate: updateStatus } = useUpdateOrderStatus();
  const { mutate: deleteOrder, isPending: isDeleting } = useDeleteOrder();
  const { mutate: createOrder, isPending: isCreating } = useCreateOrder();
  const { mutate: updateOrder, isPending: isUpdating } = useUpdateOrder();

  // Component States
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  // Forms
  const form = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: { guestName: "", roomNumber: "", quantity: 1, amount: 0, specialRequest: "" }
  });

  const editForm = useForm<OrderFormValues>({
    resolver: zodResolver(orderSchema),
  });

  // Handlers for URL Sync (Simplified by useUrlFilters)
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter("search", e.target.value);
    setFilter("page", 1);
  };

  const handleStatusChange = (val: OrderStatus | "All") => {
    setFilter("status", val);
    setFilter("page", 1);
  };

  const handleServiceChange = (val: ServiceType | "All Services") => {
    setFilter("service", val);
    setFilter("page", 1);
  };

  const handleSortChange = (val: "Newest First" | "Oldest First") => {
    setFilter("sort", val);
    setFilter("page", 1);
  };

  // Actions
  const handleRowClick = useCallback((order: Order) => {
    setSelectedOrder(order);
    setIsDetailsOpen(true);
  }, []);

  const openEditModal = useCallback((order: Order) => {
    setSelectedOrder(order);
    editForm.reset(order);
    setIsEditOpen(true);
  }, [editForm]);

  const openDeleteModal = useCallback((order: Order) => {
    setSelectedOrder(order);
    setIsDeleteOpen(true);
  }, []);

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    updateStatus({ id, status });
  }, [updateStatus]);

  const onSubmitCreate = (values: OrderFormValues) => {
    createOrder(values, {
      onSuccess: () => {
        setIsCreateOpen(false);
        form.reset();
      }
    });
  };

  const onSubmitEdit = (values: OrderFormValues) => {
    if (!selectedOrder) return;
    updateOrder({ id: selectedOrder.id, data: values }, {
      onSuccess: () => {
        setIsEditOpen(false);
      }
    });
  };

  const handleConfirmDelete = () => {
    if (!selectedOrder) return;
    deleteOrder(selectedOrder.id, {
      onSuccess: () => {
        setIsDeleteOpen(false);
        if (isDetailsOpen) setIsDetailsOpen(false);
      }
    });
  };

  // Deep-linking effect for specific order
  const { filters: deepLinkFilters } = useUrlFilters({ orderId: "" });
  
  // Re-enable this once a reliable query hook for getOrderById is made, or just use direct API for deep link
  /* 
  useEffect(() => {
    const targetOrderId = deepLinkFilters.orderId;
    if (targetOrderId) {
      orderApi.getOrderById(targetOrderId).then(order => {
        if (order) handleRowClick(order);
      });
    }
  }, [deepLinkFilters.orderId, handleRowClick]);
  */

  return (
    <div className="space-y-6 pb-10 max-w-7xl mx-auto">
      <PageHeader
        title="Order Management"
        description="Monitor, update, and manage all guest service requests in real-time."
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="h-9 font-semibold shadow-sm">
            <Plus className="mr-2 h-4 w-4" /> Create Order
          </Button>
        }
      />

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-lg border shadow-sm">
        <div className="flex flex-1 w-full gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by guest, room, or ID..." 
              className="pl-9 h-9 w-full bg-background"
              value={filters.search}
              onChange={handleSearchChange}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={filters.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-[140px] h-9 bg-background">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                {ORDER_STATUSES.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={filters.service} onValueChange={handleServiceChange}>
              <SelectTrigger className="w-[160px] h-9 bg-background hidden md:flex">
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
        
        <Select value={filters.sort} onValueChange={handleSortChange}>
          <SelectTrigger className="w-[140px] h-9 bg-background">
            <SelectValue placeholder="Sort By" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Newest First">Newest First</SelectItem>
            <SelectItem value="Oldest First">Oldest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <OrderTable
        orders={data?.data}
        isLoading={isLoading}
        onRowClick={handleRowClick}
        onEditClick={openEditModal}
        onDeleteClick={openDeleteModal}
        onStatusChange={updateOrderStatus}
      />

      {data && data.totalPages > 1 && (
        <Pagination
          page={filters.page}
          totalPages={data.totalPages}
          totalItems={data.totalItems}
          onPageChange={(page) => setFilter("page", page)}
          itemName="orders"
        />
      )}

      {/* Extracted Modals and Sheets */}
      <OrderDetailsSheet
        order={selectedOrder}
        isOpen={isDetailsOpen}
        onOpenChange={setIsDetailsOpen}
        onStatusChange={updateOrderStatus}
        onEdit={() => {
          if(selectedOrder) openEditModal(selectedOrder);
          setIsDetailsOpen(false);
        }}
        onDelete={() => {
          if(selectedOrder) openDeleteModal(selectedOrder);
        }}
      />

      <CreateOrderDialog
        isCreateOpen={isCreateOpen}
        setIsCreateOpen={setIsCreateOpen}
        form={form}
        onSubmitCreate={onSubmitCreate}
        isCreating={isCreating}
      />

      <EditOrderDialog
        isEditOpen={isEditOpen}
        setIsEditOpen={setIsEditOpen}
        editForm={editForm}
        onSubmitEdit={onSubmitEdit}
        isUpdating={isUpdating}
        selectedOrder={selectedOrder}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Cancel Order"
        description={<>Are you sure you want to cancel order <strong>{selectedOrder?.id}</strong>? This action cannot be undone.</>}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        confirmLabel="Cancel Order"
        variant="destructive"
      />
    </div>
  );
}
