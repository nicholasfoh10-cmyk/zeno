import { Badge } from '@/components/ui/badge'
import { type Status } from '@/lib/config'

interface StatusBadgeProps {
  status: Status
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants = {
    GREEN: 'bg-green-100 text-green-800 border-green-200',
    YELLOW: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    RED: 'bg-red-100 text-red-800 border-red-200'
  }

  return (
    <Badge 
      variant="outline" 
      className={`${variants[status]} ${className || ''}`}
    >
      {status}
    </Badge>
  )
}
