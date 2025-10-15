import type { NormalizedReport } from "./parsePdf";
import { scoreIdentity, scoreCredit, scoreCriminal, scoreEvictions, scoreEmployment, overallStatus } from "./scoring";

export type SummaryJson = {
  overall: "GREEN" | "YELLOW" | "RED";
  sections: Record<string, { status: "GREEN" | "YELLOW" | "RED"; explanation: string }>;
  notes: string[];
};

export function computeSummary(report: NormalizedReport, opts?: { rentAmount?: number }): SummaryJson {
  const identity = scoreIdentity(report);
  const credit = scoreCredit(report);
  const criminal = scoreCriminal(report);
  const evictions = scoreEvictions(report);
  const employment = scoreEmployment(report, opts?.rentAmount);

  const overall = overallStatus([identity.status, credit.status, criminal.status, evictions.status, employment.status]);

  return {
    overall,
    sections: {
      identity,
      credit,
      criminal,
      evictions,
      employment,
    },
    notes: [
      "Coverage can vary by county. Some records may not be included.",
      "This summary is informational and not legal advice.",
    ],
  };
}
