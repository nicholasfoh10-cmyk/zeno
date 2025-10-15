import { cn } from "@/lib/utils";
import { CheckCircle2, AlertTriangle, XCircle } from "lucide-react";

export function StatusBadge({ status }: { status: "GREEN" | "YELLOW" | "RED" }) {
  const styles = {
    GREEN: "bg-green-100 text-green-800 border-green-200",
    YELLOW: "bg-yellow-100 text-yellow-800 border-yellow-200",
    RED: "bg-red-100 text-red-800 border-red-200",
  } as const;
  const Icon = status === "GREEN" ? CheckCircle2 : status === "YELLOW" ? AlertTriangle : XCircle;
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-sm", styles[status])}>
      <Icon size={14} aria-hidden />
      <span className="sr-only">Status:</span>
      <span>{status}</span>
    </span>
  );
}
