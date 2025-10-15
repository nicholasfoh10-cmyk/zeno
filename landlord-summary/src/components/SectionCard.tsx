import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "./StatusBadge"
import { SectionSummary } from "@/lib/scoring"
import { ChevronRight } from "lucide-react"

interface SectionCardProps {
  title: string
  description?: string
  summary: SectionSummary
  onViewDetails?: () => void
}

export function SectionCard({ title, description, summary, onViewDetails }: SectionCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-base font-medium">{title}</CardTitle>
          {description && (
            <CardDescription className="text-sm">{description}</CardDescription>
          )}
        </div>
        <StatusBadge status={summary.status} />
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 mb-3">{summary.explanation}</p>
        {onViewDetails && (
          <Button variant="ghost" size="sm" onClick={onViewDetails} className="p-0 h-auto">
            View details <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        )}
      </CardContent>
    </Card>
  )
}