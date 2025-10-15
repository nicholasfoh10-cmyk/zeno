import React from "react";
import { Badge } from "./ui/badge";
import { CheckCircle, AlertCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export type Status = "GREEN" | "YELLOW" | "RED";

interface StatusBadgeProps {
  status: Status;
  showIcon?: boolean;
  className?: string;
}

export function StatusBadge({
  status,
  showIcon = true,
  className,
}: StatusBadgeProps) {
  const config = {
    GREEN: {
      label: "Good",
      icon: CheckCircle,
      className: "bg-green-100 text-green-800 border-green-200",
    },
    YELLOW: {
      label: "Review",
      icon: AlertCircle,
      className: "bg-yellow-100 text-yellow-800 border-yellow-200",
    },
    RED: {
      label: "Caution",
      icon: XCircle,
      className: "bg-red-100 text-red-800 border-red-200",
    },
  };

  const { label, icon: Icon, className: badgeClassName } = config[status];

  return (
    <Badge
      variant="outline"
      className={cn(badgeClassName, "flex items-center gap-1", className)}
    >
      {showIcon && <Icon className="h-3 w-3" />}
      {label}
    </Badge>
  );
}
