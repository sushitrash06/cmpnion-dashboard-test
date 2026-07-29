import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import type { UseFormReturn } from "react-hook-form";
import type { GuestFormValues, Guest } from "../../types/guest";
import { GUEST_STATUSES } from "../../constants";
import React from "react";

interface EditGuestDialogProps {
  isEditOpen: boolean;
  setIsEditOpen: (open: boolean) => void;
  editForm: UseFormReturn<GuestFormValues>;
  onSubmitEdit: (data: GuestFormValues) => void;
  isUpdating: boolean;
  selectedGuest: Guest | null;
}

export const EditGuestDialog = React.memo(function EditGuestDialog({
  isEditOpen,
  setIsEditOpen,
  editForm,
  onSubmitEdit,
  isUpdating,
  selectedGuest,
}: EditGuestDialogProps) {
  return (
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
                {GUEST_STATUSES.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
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
  );
});
