import { useState, useCallback, useMemo, useEffect } from "react";
import { Plus, Search, Filter } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { useOrders, useUpdateOrderStatus, useDeleteOrder, useCreateOrder, useUpdateOrder } from "../hooks/useOrders";
import type { OrderStatus, ServiceType, OrderFormValues } from "../types/order";
import { OrderTable } from "../components/orders/OrderTable";
import { OrderFilters } from "../components/orders/OrderFilters";
import { OrderDetailsSheet } from "../components/orders/OrderDetailsSheet";
import { CreateOrderDialog } from "../components/orders/CreateOrderDialog";
import { EditOrderDialog } from "../components/orders/EditOrderDialog";
import { useOrderModals } from "../hooks/useOrderModals";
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

  // Queries & Mutations
  const { data: ordersData, isLoading } = useOrders({
    ...filters,
    search: debouncedSearch,
  });
  
  const { mutate: updateStatus } = useUpdateOrderStatus();
  const { mutate: deleteOrder, isPending: isDeleting } = useDeleteOrder();
  const { mutate: createOrder, isPending: isCreating } = useCreateOrder();
  const { mutate: updateOrder, isPending: isUpdating } = useUpdateOrder();

  // Modals state management from custom hook
  const {
    selectedOrder,
    isDetailsOpen, setIsDetailsOpen,
    isCreateOpen, setIsCreateOpen,
    isEditOpen, setIsEditOpen,
    isDeleteOpen, setIsDeleteOpen,
    createForm, editForm,
    openDetails, openEdit, openDelete
  } = useOrderModals();

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    updateStatus({ id, status });
  }, [updateStatus]);

  const onSubmitCreate = (values: OrderFormValues) => {
    createOrder(values, {
      onSuccess: () => {
        setIsCreateOpen(false);
        createForm.reset();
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

  // Read orderId directly from URL to support navigation while already on the page
  const [searchParams] = useSearchParams();
  const targetOrderId = searchParams.get("orderId");

  useEffect(() => {
    if (targetOrderId && !isDetailsOpen) {
      orderApi.getOrderById(targetOrderId).then(order => {
        if (order) openDetails(order);
      });
    }
  }, [targetOrderId, openDetails, isDetailsOpen]);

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

      <OrderFilters
        filters={filters as any} // temporary casting to fit the union types perfectly since useUrlFilters sets them correctly
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onServiceChange={handleServiceChange}
        onSortChange={handleSortChange}
      />

      <OrderTable
        orders={ordersData?.data}
        isLoading={isLoading}
        onRowClick={openDetails}
        onEditClick={openEdit}
        onDeleteClick={openDelete}
        onStatusChange={updateOrderStatus}
      />

      {ordersData && ordersData.totalPages > 1 && (
        <Pagination
          page={filters.page}
          totalPages={ordersData.totalPages}
          totalItems={ordersData.totalItems}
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
          if(selectedOrder) openEdit(selectedOrder);
          setIsDetailsOpen(false);
        }}
        onDelete={() => {
          if(selectedOrder) openDelete(selectedOrder);
        }}
      />

      <CreateOrderDialog
        isCreateOpen={isCreateOpen}
        setIsCreateOpen={setIsCreateOpen}
        form={createForm}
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
