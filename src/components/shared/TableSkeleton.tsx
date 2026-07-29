import { TableRow, TableCell } from "../ui/table";
import { Skeleton } from "../ui/skeleton";
import React from "react";

interface TableSkeletonProps {
  columns: number;
  rows?: number;
}

export const TableSkeleton = React.memo(function TableSkeleton({
  columns,
  rows = 5,
}: TableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i}>
          {Array.from({ length: columns }).map((_, j) => (
            <TableCell key={j}>
              <Skeleton className="h-6 w-full" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
});
