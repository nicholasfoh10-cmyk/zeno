import { Badge } from "@/components/ui/badge"
import { CheckCircle, AlertCircle, XCircle } from "lucide-react"
import { StatusColor } from "@/lib/scoring"

interface StatusBadgeProps {
  status: StatusColor
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = {
    GREEN: {
      variant: "default" as const,
      icon: CheckCircle,
      label: "Good",
      className: "bg-green-100 text-green-800 border-green-200"
    },
    YELLOW: {
      variant: "secondary" as const,
      icon: AlertCircle,
      label: "Review",
      className: "bg-yellow-100 text-yellow-800 border-yellow-200"
    },
    RED: {
      variant: "destructive" as const,
      icon: XCircle,
      label: "Concern",
      className: "bg-red-100 text-red-800 border-red-200"
    }
  }

  const { icon: Icon, label, className: statusClassName } = config[status]

  return (
    <Badge className={`${statusClassName} ${className}`}>
      <Icon className="w-3 h-3 mr-1" />
      {label}
    </Badge>
  )
}