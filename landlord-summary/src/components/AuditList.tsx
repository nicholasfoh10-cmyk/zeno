import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"

interface AuditLog {
  id: string
  event: string
  meta?: any
  createdAt: string
}

interface AuditListProps {
  logs: AuditLog[]
}

const eventLabels: Record<string, string> = {
  SCREENING_CREATED: "Screening Created",
  CONSENT_SENT: "Consent Email Sent",
  CONSENT_ACCEPTED: "Consent Granted",
  REPORT_UPLOADED: "Report Uploaded",
  REPORT_FETCHED_MOCK: "Mock Report Fetched",
  SUMMARY_COMPUTED: "Summary Generated",
  PDF_EXPORTED: "PDF Exported"
}

const eventColors: Record<string, string> = {
  SCREENING_CREATED: "bg-blue-100 text-blue-800",
  CONSENT_SENT: "bg-purple-100 text-purple-800",
  CONSENT_ACCEPTED: "bg-green-100 text-green-800",
  REPORT_UPLOADED: "bg-orange-100 text-orange-800",
  REPORT_FETCHED_MOCK: "bg-orange-100 text-orange-800",
  SUMMARY_COMPUTED: "bg-indigo-100 text-indigo-800",
  PDF_EXPORTED: "bg-gray-100 text-gray-800"
}

export function AuditList({ logs }: AuditListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Activity Log</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {logs.length === 0 ? (
          <p className="text-sm text-gray-500">No activity yet</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-b-0">
              <div className="flex items-center space-x-3">
                <Badge className={eventColors[log.event] || "bg-gray-100 text-gray-800"}>
                  {eventLabels[log.event] || log.event}
                </Badge>
                <span className="text-sm text-gray-600">
                  {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                </span>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  )
}