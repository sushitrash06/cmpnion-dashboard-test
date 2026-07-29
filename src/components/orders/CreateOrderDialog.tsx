import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import type { UseFormReturn } from "react-hook-form";
import type { OrderFormValues } from "../../types/order";

interface CreateOrderDialogProps {
  isCreateOpen: boolean;
  setIsCreateOpen: (open: boolean) => void;
  form: UseFormReturn<OrderFormValues>;
  onSubmitCreate: (data: OrderFormValues) => void;
  isCreating: boolean;
}

export function CreateOrderDialog({
  isCreateOpen,
  setIsCreateOpen,
  form,
  onSubmitCreate,
  isCreating
}: CreateOrderDialogProps) {
  return (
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
              <Input {...form.register("guestName")} placeholder="e.g. John Doe" />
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
                <SelectValue placeholder="Select a service" />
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
              <label className="text-sm font-medium">Estimated Amount ($)</label>
              <Input type="number" step="0.01" {...form.register("amount", { valueAsNumber: true })} />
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
  );
}
