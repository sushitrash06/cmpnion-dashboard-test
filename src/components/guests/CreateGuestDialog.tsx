import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import type { UseFormReturn } from "react-hook-form";
import type { GuestFormValues } from "../../types/guest";
import { GUEST_STATUSES } from "../../constants";
import React from "react";

interface CreateGuestDialogProps {
  isCreateOpen: boolean;
  setIsCreateOpen: (open: boolean) => void;
  form: UseFormReturn<GuestFormValues>;
  onSubmitCreate: (data: GuestFormValues) => void;
  isCreating: boolean;
}

export const CreateGuestDialog = React.memo(function CreateGuestDialog({
  isCreateOpen,
  setIsCreateOpen,
  form,
  onSubmitCreate,
  isCreating,
}: CreateGuestDialogProps) {
  return (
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
                {GUEST_STATUSES.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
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
  );
});
