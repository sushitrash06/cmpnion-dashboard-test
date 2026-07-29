import { useCallback } from "react";
import { Plus } from "lucide-react";
import { Button } from "../components/ui/button";
import { useGuests, useCreateGuest, useUpdateGuest, useDeleteGuest } from "../hooks/useGuests";
import type { GuestStatus, GuestFormValues } from "../types/guest";
import { GuestTable } from "../components/guests/GuestTable";
import { GuestFilters } from "../components/guests/GuestFilters";
import { CreateGuestDialog } from "../components/guests/CreateGuestDialog";
import { EditGuestDialog } from "../components/guests/EditGuestDialog";
import { useGuestModals } from "../hooks/useGuestModals";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { PageHeader } from "../components/shared/PageHeader";
import { Pagination } from "../components/shared/Pagination";
import { useUrlFilters } from "../hooks/useUrlFilters";
import { useDebouncedValue } from "../hooks/useDebouncedValue";

export function GuestList() {
  const { filters, setFilter } = useUrlFilters({
    search: "",
    status: "All" as GuestStatus | "All",
    page: 1,
  });

  const debouncedSearch = useDebouncedValue(filters.search, 300);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter("search", e.target.value);
    setFilter("page", 1);
  };

  const handleStatusChange = (val: GuestStatus | "All") => {
    setFilter("status", val);
    setFilter("page", 1);
  };

  const { data: guestsData, isLoading, isError, error, refetch } = useGuests(
    {
      search: debouncedSearch,
      status: filters.status,
    },
    filters.page,
    10
  );

  const { mutate: createGuest, isPending: isCreating } = useCreateGuest();
  const { mutate: updateGuest, isPending: isUpdating } = useUpdateGuest();
  const { mutate: deleteGuest, isPending: isDeleting } = useDeleteGuest();

  // Modals state management from custom hook
  const {
    selectedGuest,
    isCreateOpen, setIsCreateOpen,
    isEditOpen, setIsEditOpen,
    isDeleteOpen, setIsDeleteOpen,
    createForm, editForm,
    openEdit, openDelete
  } = useGuestModals();

  const updateGuestStatus = useCallback((id: string, status: GuestStatus) => {
    updateGuest({ id, status });
  }, [updateGuest]);

  const onSubmitCreate = (values: GuestFormValues) => {
    createGuest(
      {
        ...values,
        checkInDate: new Date(values.checkInDate).toISOString(),
        checkOutDate: new Date(values.checkOutDate).toISOString(),
      },
      {
        onSuccess: () => {
          setIsCreateOpen(false);
          createForm.reset();
        }
      }
    );
  };

  const onSubmitEdit = (values: GuestFormValues) => {
    if (!selectedGuest) return;
    updateGuest(
      {
        id: selectedGuest.id,
        ...values,
        checkInDate: new Date(values.checkInDate).toISOString(),
        checkOutDate: new Date(values.checkOutDate).toISOString(),
      },
      {
        onSuccess: () => setIsEditOpen(false)
      }
    );
  };

  const handleConfirmDelete = () => {
    if (!selectedGuest) return;
    deleteGuest(selectedGuest.id, {
      onSuccess: () => setIsDeleteOpen(false)
    });
  };

  return (
    <div className="space-y-6 pb-10 max-w-7xl mx-auto">
      <PageHeader
        title="Guest List"
        description="Manage hotel guests, view their details, and track their stay."
        actions={
          <Button onClick={() => setIsCreateOpen(true)} className="h-9 font-semibold shadow-sm">
            <Plus className="mr-2 h-4 w-4" /> Add Guest
          </Button>
        }
      />

      <GuestFilters
        filters={filters}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
      />

      <GuestTable
        guests={guestsData?.data}
        isLoading={isLoading}
        isError={isError}
        error={error}
        refetch={refetch}
        openEditModal={openEdit}
        openDeleteModal={openDelete}
        updateGuestStatus={updateGuestStatus}
      />

      {guestsData && guestsData.totalPages > 1 && (
        <Pagination
          page={filters.page}
          totalPages={guestsData.totalPages}
          totalItems={guestsData.totalItems}
          onPageChange={(page) => setFilter("page", page)}
          itemName="guests"
        />
      )}

      <CreateGuestDialog
        isCreateOpen={isCreateOpen}
        setIsCreateOpen={setIsCreateOpen}
        form={createForm}
        onSubmitCreate={onSubmitCreate}
        isCreating={isCreating}
      />

      <EditGuestDialog
        isEditOpen={isEditOpen}
        setIsEditOpen={setIsEditOpen}
        editForm={editForm}
        onSubmitEdit={onSubmitEdit}
        isUpdating={isUpdating}
        selectedGuest={selectedGuest}
      />

      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Guest"
        description={<>Are you sure you want to remove <strong>{selectedGuest?.name}</strong>? This action cannot be undone.</>}
        onConfirm={handleConfirmDelete}
        isLoading={isDeleting}
        confirmLabel="Delete"
        variant="destructive"
      />
    </div>
  );
}
