import { CONFIG, NormalizedReport, SummaryJson, TrafficLight } from "./config";
import { scoreIdentity, scoreCredit, scoreCriminal, scoreEvictions, scoreEmployment, combineOverall } from "./scoring";

export function buildSummary(report: NormalizedReport, opts: { rentMonthly: number }): SummaryJson {
  const identity: TrafficLight = scoreIdentity(report);
  const credit: TrafficLight = scoreCredit(report);
  const criminal: TrafficLight = scoreCriminal(report);
  const evictions: TrafficLight = scoreEvictions(report);
  const employment: TrafficLight = scoreEmployment(report, opts.rentMonthly);

  const sections = {
    identity: {
      status: identity,
      explanation: report.identity.verified
        ? "Identity verified. Name and date of birth match official records. No discrepancies flagged."
        : "Identity could not be verified or mismatched information was found.",
    },
    credit: {
      status: credit,
      explanation: `Credit score ${report.credit.score} with ${report.credit.delinquencies} past-due account(s).`,
    },
    criminal: {
      status: criminal,
      explanation:
        report.criminal.recordsFound === 0
          ? "No criminal records found in the databases we searched in the last 7 years. Some jurisdictions may not report digitally."
          : "Criminal records found. Review details for recency and severity.",
    },
    evictions: {
      status: evictions,
      explanation:
        report.evictions.recordsFound === 0
          ? "No eviction records found."
          : `${report.evictions.recordsFound} eviction record(s) found. Most recent: ${report.evictions.items?.[0]?.jurisdiction || "N/A"} on ${report.evictions.items?.[0]?.date || "N/A"}.`,
    },
    employment: {
      status: employment,
      explanation: (() => {
        if (!report.employment.verified) return "Employment not verified.";
        const income = report.employment.incomeMonthly || 0;
        const x = opts.rentMonthly > 0 ? (income / opts.rentMonthly).toFixed(1) : "0";
        return `Employer verified. Estimated monthly income ${income}. That covers about ${x}x the listed rent.`;
      })(),
    },
  } as const;

  const overall = combineOverall([
    sections.identity.status,
    sections.credit.status,
    sections.criminal.status,
    sections.evictions.status,
    sections.employment.status,
  ]);

  return {
    overall,
    sections: sections as any,
    notes: [
      "Coverage can vary by county. Some records may not be included.",
      "This summary is informational and not legal advice.",
    ],
  };
}
