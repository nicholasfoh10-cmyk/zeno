import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatDistanceToNow } from 'date-fns'

interface AuditLog {
  id: string
  event: string
  meta?: any
  createdAt: string
}

interface AuditListProps {
  auditLogs: AuditLog[]
}

export function AuditList({ auditLogs }: AuditListProps) {
  const getEventDescription = (event: string) => {
    switch (event) {
      case 'SCREENING_CREATED':
        return 'Screening created'
      case 'CONSENT_SENT':
        return 'Consent email sent'
      case 'CONSENT_ACCEPTED':
        return 'Consent accepted by applicant'
      case 'REPORT_UPLOADED':
        return 'Background report uploaded'
      case 'REPORT_FETCHED_MOCK':
        return 'Mock report fetched'
      case 'SUMMARY_COMPUTED':
        return 'Summary computed'
      case 'PDF_EXPORTED':
        return 'PDF summary exported'
      default:
        return event.replace(/_/g, ' ').toLowerCase()
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Audit Log</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {auditLogs.length === 0 ? (
            <p className="text-sm text-gray-500">No audit events yet</p>
          ) : (
            auditLogs.map((log) => (
              <div key={log.id} className="flex items-start space-x-3 py-2 border-b border-gray-100 last:border-b-0">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {getEventDescription(log.event)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                  </p>
                  {log.meta && Object.keys(log.meta).length > 0 && (
                    <details className="mt-1">
                      <summary className="text-xs text-gray-400 cursor-pointer hover:text-gray-600">
                        View details
                      </summary>
                      <pre className="text-xs text-gray-500 mt-1 p-2 bg-gray-50 rounded overflow-x-auto">
                        {JSON.stringify(log.meta, null, 2)}
                      </pre>
                    </details>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
