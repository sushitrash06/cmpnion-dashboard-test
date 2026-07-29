import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import type { UseFormReturn } from "react-hook-form";
import type { OrderFormValues, Order } from "../../types/order";


interface EditOrderDialogProps {
  isEditOpen: boolean;
  setIsEditOpen: (open: boolean) => void;
  editForm: UseFormReturn<OrderFormValues>;
  onSubmitEdit: (data: OrderFormValues) => void;
  isUpdating: boolean;
  selectedOrder: Order | null;
}

export function EditOrderDialog({
  isEditOpen,
  setIsEditOpen,
  editForm,
  onSubmitEdit,
  isUpdating,
  selectedOrder
}: EditOrderDialogProps) {
  return (
    <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edit Order Details</DialogTitle>
          <DialogDescription>
            Updating details for order <strong>{selectedOrder?.id}</strong>.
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
              <Input type="number" {...editForm.register("quantity", { valueAsNumber: true })} min={1} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Estimated Amount ($)</label>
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
  );
}
