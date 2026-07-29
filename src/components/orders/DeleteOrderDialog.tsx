import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";
import type { Order } from "../../types/order";
import React from "react";

interface DeleteOrderDialogProps {
  isDeleteOpen: boolean;
  setIsDeleteOpen: (open: boolean) => void;
  selectedOrder: Order | null;
  handleConfirmDelete: () => void;
  isDeleting: boolean;
}

export function DeleteOrderDialog({
  isDeleteOpen,
  setIsDeleteOpen,
  selectedOrder,
  handleConfirmDelete,
  isDeleting
}: DeleteOrderDialogProps) {
  return (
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
  );
}
