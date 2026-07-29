import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useGuests, useCreateGuest, useUpdateGuest, useDeleteGuest } from "../hooks/useGuests";
import type { Guest, GuestStatus } from "../types/guest";
import { format } from "date-fns";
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
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle
} from "../components/ui/dialog";
import { MoreHorizontal, Search, FileDown, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Skeleton } from "../components/ui/skeleton";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const guestSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(1, "Phone is required"),
  roomNumber: z.string().min(1, "Room number is required"),
  checkInDate: z.string().min(1, "Check-in date is required"),
  checkOutDate: z.string().min(1, "Check-out date is required"),
  status: z.enum(["Checked In", "Checked Out", "Reserved"] as const)
});

type GuestFormValues = z.infer<typeof guestSchema>;

export function GuestList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [statusFilter, setStatusFilter] = useState<GuestStatus | "All">((searchParams.get("status") as GuestStatus) || "All");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (page > 1) params.set("page", page.toString());
    setSearchParams(params, { replace: true });
  }, [search, statusFilter, page, setSearchParams]);

  const handleFilterChange = (setter: any, value: any) => {
    setter(value);
    setPage(1);
  };

  // Modals state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);

  const { data: paginatedData, isLoading } = useGuests({ search, status: statusFilter }, page, 10);
  const guests = paginatedData?.data;
  const totalPages = paginatedData?.totalPages || 1;
  const totalItems = paginatedData?.totalItems || 0;

  const { mutate: createGuest, isPending: isCreating } = useCreateGuest();
  const { mutate: updateGuest, isPending: isUpdating } = useUpdateGuest();
  const { mutate: deleteGuest, isPending: isDeleting } = useDeleteGuest();

  const form = useForm<GuestFormValues>({
    resolver: zodResolver(guestSchema),
    defaultValues: {
      name: "", email: "", phone: "", roomNumber: "",
      checkInDate: new Date().toISOString().split('T')[0],
      checkOutDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
      status: "Reserved"
    }
  });

  const editForm = useForm<GuestFormValues>({
    resolver: zodResolver(guestSchema)
  });

  const openEditModal = (guest: Guest) => {
    setSelectedGuest(guest);
    editForm.reset({
      name: guest.name,
      email: guest.email,
      phone: guest.phone,
      roomNumber: guest.roomNumber,
      checkInDate: guest.checkInDate.split('T')[0],
      checkOutDate: guest.checkOutDate.split('T')[0],
      status: guest.status
    });
    setIsEditOpen(true);
  };

  const openDeleteModal = (guest: Guest) => {
    setSelectedGuest(guest);
    setIsDeleteOpen(true);
  };

  const onSubmitCreate = (data: GuestFormValues) => {
    createGuest({
      ...data,
      checkInDate: new Date(data.checkInDate).toISOString(),
      checkOutDate: new Date(data.checkOutDate).toISOString(),
    }, {
      onSuccess: () => {
        toast.success("Guest added successfully");
        setIsCreateOpen(false);
        form.reset();
      },
      onError: () => toast.error("Failed to add guest")
    });
  };

  const onSubmitEdit = (data: GuestFormValues) => {
    if (!selectedGuest) return;
    updateGuest({
      id: selectedGuest.id,
      ...data,
      checkInDate: new Date(data.checkInDate).toISOString(),
      checkOutDate: new Date(data.checkOutDate).toISOString(),
    }, {
      onSuccess: () => {
        toast.success("Guest updated successfully");
        setIsEditOpen(false);
      },
      onError: () => toast.error("Failed to update guest")
    });
  };

  const handleConfirmDelete = () => {
    if (!selectedGuest) return;
    deleteGuest(selectedGuest.id, {
      onSuccess: () => {
        toast.success("Guest deleted successfully");
        setIsDeleteOpen(false);
      },
      onError: () => toast.error("Failed to delete guest")
    });
  };

  const getStatusBadge = (status: GuestStatus) => {
    switch (status) {
      case "Checked In": return <Badge variant="outline" className="text-emerald-600 bg-emerald-50 border-emerald-200">Checked In</Badge>;
      case "Checked Out": return <Badge variant="outline" className="text-gray-600 bg-gray-50 border-gray-200">Checked Out</Badge>;
      case "Reserved": return <Badge variant="outline" className="text-blue-600 bg-blue-50 border-blue-200">Reserved</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Guest Registry</h1>
          <p className="text-muted-foreground">Manage guest profiles, check-ins, and reservations.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline"><FileDown className="mr-2 h-4 w-4" /> Export</Button>
          <Button onClick={() => setIsCreateOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Guest</Button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between bg-card p-2 rounded-lg border shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search guests..."
              className="pl-9 bg-muted/50"
              value={search}
              onChange={(e) => handleFilterChange(setSearch, e.target.value)}
            />
          </div>

          <Select value={statusFilter} onValueChange={(v) => handleFilterChange(setStatusFilter, v)}>
            <SelectTrigger className="w-[160px] bg-muted/50">
              <SelectValue placeholder="Guest Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Statuses</SelectItem>
              <SelectItem value="Checked In">Checked In</SelectItem>
              <SelectItem value="Checked Out">Checked Out</SelectItem>
              <SelectItem value="Reserved">Reserved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Guests Table */}
      <div className="bg-card border rounded-lg shadow-sm overflow-hidden">
        <Table>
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
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 6 }).map((_, j) => (
                    <TableCell key={j}><Skeleton className="h-6 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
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
                    <div className="text-sm font-medium">In: {format(new Date(guest.checkInDate), "MMM d, yyyy")}</div>
                    <div className="text-xs text-muted-foreground">Out: {format(new Date(guest.checkOutDate), "MMM d, yyyy")}</div>
                  </TableCell>
                  <TableCell>{getStatusBadge(guest.status)}</TableCell>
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
                          <DropdownMenuItem onClick={() => updateGuest({ id: guest.id, status: "Checked In" })}>
                            Check In
                          </DropdownMenuItem>
                        )}
                        {guest.status === "Checked In" && (
                          <DropdownMenuItem onClick={() => updateGuest({ id: guest.id, status: "Checked Out" })}>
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

        {!isLoading && (
          <div className="flex items-center justify-between p-4 border-t bg-muted/10">
            <div className="text-sm text-muted-foreground">
              Showing <span className="font-medium text-foreground">{(page - 1) * 10 + 1}</span> to <span className="font-medium text-foreground">{Math.min(page * 10, totalItems)}</span> of <span className="font-medium text-foreground">{totalItems}</span> guests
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

      {/* Create Guest Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Add New Guest</DialogTitle>
            <DialogDescription>
              Enter the guest's details to register them in the system.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmitCreate)} className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input {...form.register("name")} placeholder="John Doe" />
              {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input {...form.register("email")} type="email" placeholder="john@example.com" />
                {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Phone</label>
                <Input {...form.register("phone")} placeholder="+1 555-0000" />
                {form.formState.errors.phone && <p className="text-xs text-destructive">{form.formState.errors.phone.message}</p>}
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Room Number</label>
              <Input {...form.register("roomNumber")} placeholder="e.g. 101" />
              {form.formState.errors.roomNumber && <p className="text-xs text-destructive">{form.formState.errors.roomNumber.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Check-in</label>
                <Input {...form.register("checkInDate")} type="date" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Check-out</label>
                <Input {...form.register("checkOutDate")} type="date" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select onValueChange={(val: any) => form.setValue("status", val)} defaultValue={form.getValues("status")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Reserved">Reserved</SelectItem>
                  <SelectItem value="Checked In">Checked In</SelectItem>
                  <SelectItem value="Checked Out">Checked Out</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isCreating}>{isCreating ? "Adding..." : "Add Guest"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Guest Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Guest</DialogTitle>
            <DialogDescription>
              Update information for {selectedGuest?.name}.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={editForm.handleSubmit(onSubmitEdit)} className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <Input {...editForm.register("name")} placeholder="John Doe" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input {...editForm.register("email")} type="email" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Phone</label>
                <Input {...editForm.register("phone")} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Room Number</label>
              <Input {...editForm.register("roomNumber")} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Check-in</label>
                <Input {...editForm.register("checkInDate")} type="date" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Check-out</label>
                <Input {...editForm.register("checkOutDate")} type="date" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <Select onValueChange={(val: any) => editForm.setValue("status", val)} defaultValue={editForm.getValues("status")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Reserved">Reserved</SelectItem>
                  <SelectItem value="Checked In">Checked In</SelectItem>
                  <SelectItem value="Checked Out">Checked Out</SelectItem>
                </SelectContent>
              </Select>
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
            <DialogTitle>Delete Guest</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the profile for <strong>{selectedGuest?.name}</strong>? This action cannot be undone.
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
