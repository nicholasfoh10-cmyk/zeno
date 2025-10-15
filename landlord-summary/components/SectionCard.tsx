import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { StatusBadge, Status } from "./StatusBadge";

interface SectionCardProps {
  title: string;
  status: Status;
  explanation: string;
  icon?: React.ReactNode;
}

export function SectionCard({
  title,
  status,
  explanation,
  icon,
}: SectionCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {icon}
            <CardTitle className="text-lg">{title}</CardTitle>
          </div>
          <StatusBadge status={status} />
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600">{explanation}</p>
      </CardContent>
    </Card>
  );
}
