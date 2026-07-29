import { Button } from "../ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import React from "react";

interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  itemName?: string;
}

export const Pagination = React.memo(function Pagination({
  page,
  totalPages,
  totalItems,
  onPageChange,
  pageSize = 10,
  itemName = "items",
}: PaginationProps) {
  return (
    <div className="flex items-center justify-between p-4 border-t bg-muted/10">
      <div className="text-sm text-muted-foreground">
        Showing{" "}
        <span className="font-medium text-foreground">{(page - 1) * pageSize + 1}</span>{" "}
        to{" "}
        <span className="font-medium text-foreground">{Math.min(page * pageSize, totalItems)}</span>{" "}
        of{" "}
        <span className="font-medium text-foreground">{totalItems}</span> {itemName}
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(Math.max(1, page - 1))}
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
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
        >
          Next <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </div>
    </div>
  );
});
