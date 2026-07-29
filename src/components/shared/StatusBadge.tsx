import { Badge } from "../ui/badge";
import type { StatusBadgeConfig } from "../../constants";
import React from "react";

interface StatusBadgeProps {
  config: StatusBadgeConfig;
}

export const StatusBadge = React.memo(function StatusBadge({ config }: StatusBadgeProps) {
  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
});
