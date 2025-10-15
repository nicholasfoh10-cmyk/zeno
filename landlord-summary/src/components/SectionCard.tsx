import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/StatusBadge'
import { type SectionStatus } from '@/lib/config'

interface SectionCardProps {
  title: string
  status: SectionStatus
  onClick?: () => void
}

export function SectionCard({ title, status, onClick }: SectionCardProps) {
  return (
    <Card 
      className={`cursor-pointer transition-colors hover:bg-gray-50 ${onClick ? 'hover:shadow-md' : ''}`}
      onClick={onClick}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <StatusBadge status={status.status} />
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 leading-relaxed">
          {status.explanation}
        </p>
      </CardContent>
    </Card>
  )
}
