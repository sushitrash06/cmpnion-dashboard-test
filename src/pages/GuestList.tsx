import { useState, useCallback } from "react";
import { Plus, Search, Filter } from "lucide-react";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { useGuests, useCreateGuest, useUpdateGuest, useDeleteGuest } from "../hooks/useGuests";
import type { Guest, GuestStatus, GuestFormValues } from "../types/guest";
import { guestSchema } from "../types/guest";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { GuestTable } from "../components/guests/GuestTable";
import { CreateGuestDialog } from "../components/guests/CreateGuestDialog";
import { EditGuestDialog } from "../components/guests/EditGuestDialog";
import { ConfirmDialog } from "../components/shared/ConfirmDialog";
import { PageHeader } from "../components/shared/PageHeader";
import { Pagination } from "../components/shared/Pagination";
import { useUrlFilters } from "../hooks/useUrlFilters";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { GUEST_STATUSES } from "../constants";

export function GuestList() {
  const { filters, setFilter } = useUrlFilters({
    search: "",
    status: "All" as GuestStatus | "All",
    page: 1,
  });

  const debouncedSearch = useDebouncedValue(filters.search, 300);

  const { data, isLoading } = useGuests(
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

  // Dialog states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);

  // Forms
  const form = useForm<GuestFormValues>({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      name: "", email: "", phone: "", roomNumber: "",
      checkInDate: format(new Date(), "yyyy-MM-dd"),
      checkOutDate: format(new Date(Date.now() + 86400000), "yyyy-MM-dd"),
      status: "Reserved",
    }
  });

  const editForm = useForm<GuestFormValues>({
    resolver: zodResolver(guestSchema),
  });

  // Handlers
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter("search", e.target.value);
    setFilter("page", 1);
  };

  const handleStatusChange = (val: GuestStatus | "All") => {
    setFilter("status", val);
    setFilter("page", 1);
  };

  const openEditModal = useCallback((guest: Guest) => {
    setSelectedGuest(guest);
    editForm.reset({
      name: guest.name, email: guest.email, phone: guest.phone,
      roomNumber: guest.roomNumber,
      checkInDate: format(new Date(guest.checkInDate), "yyyy-MM-dd"),
      checkOutDate: format(new Date(guest.checkOutDate), "yyyy-MM-dd"),
      status: guest.status,
    });
    setIsEditOpen(true);
  }, [editForm]);

  const openDeleteModal = useCallback((guest: Guest) => {
    setSelectedGuest(guest);
    setIsDeleteOpen(true);
  }, []);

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
          form.reset();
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

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-card p-4 rounded-lg border shadow-sm">
        <div className="flex flex-1 w-full gap-4 items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search guests by name or room..."
              className="pl-9 h-9 w-full bg-background"
              value={filters.search}
              onChange={handleSearchChange}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select value={filters.status} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-[180px] h-9 bg-background">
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

      <GuestTable
        guests={data?.data}
        isLoading={isLoading}
        openEditModal={openEditModal}
        openDeleteModal={openDeleteModal}
        updateGuestStatus={updateGuestStatus}
      />

      {data && data.totalPages > 1 && (
        <Pagination
          page={filters.page}
          totalPages={data.totalPages}
          totalItems={data.totalItems}
          onPageChange={(page) => setFilter("page", page)}
          itemName="guests"
        />
      )}

      <CreateGuestDialog
        isCreateOpen={isCreateOpen}
        setIsCreateOpen={setIsCreateOpen}
        form={form}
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
