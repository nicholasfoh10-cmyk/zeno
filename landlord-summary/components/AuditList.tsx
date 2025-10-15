import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { formatDistanceToNow } from "date-fns";

interface AuditLogEntry {
  id: string;
  event: string;
  createdAt: Date | string;
  meta?: any;
}

interface AuditListProps {
  logs: AuditLogEntry[];
}

const eventLabels: Record<string, string> = {
  SCREENING_CREATED: "Screening Created",
  CONSENT_SENT: "Consent Email Sent",
  CONSENT_ACCEPTED: "Consent Accepted",
  REPORT_UPLOADED: "Report Uploaded",
  REPORT_FETCHED_MOCK: "Mock Report Fetched",
  SUMMARY_COMPUTED: "Summary Computed",
  PDF_EXPORTED: "PDF Exported",
  SCREENING_VIEWED: "Screening Viewed",
};

export function AuditList({ logs }: AuditListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Audit Log</CardTitle>
      </CardHeader>
      <CardContent>
        {logs.length === 0 ? (
          <p className="text-sm text-gray-500">No activity yet</p>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => {
              const date =
                typeof log.createdAt === "string"
                  ? new Date(log.createdAt)
                  : log.createdAt;

              return (
                <div
                  key={log.id}
                  className="flex items-start justify-between text-sm border-l-2 border-blue-200 pl-3 py-1"
                >
                  <div>
                    <p className="font-medium">
                      {eventLabels[log.event] || log.event}
                    </p>
                    {log.meta && Object.keys(log.meta).length > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        {JSON.stringify(log.meta)}
                      </p>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                    {formatDistanceToNow(date, { addSuffix: true })}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
