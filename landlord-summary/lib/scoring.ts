import { CONFIG } from "./config";
import type { NormalizedReport } from "./parsePdf";

export type SectionStatus = "GREEN" | "YELLOW" | "RED";

export function scoreIdentity(report: NormalizedReport): { status: SectionStatus; explanation: string } {
  if (report.identity.verified) {
    return { status: "GREEN", explanation: "Identity verified. Name and DOB match SSN trace." };
  }
  return { status: "RED", explanation: "Identity mismatch or insufficient data." };
}

export function scoreCredit(report: NormalizedReport): { status: SectionStatus; explanation: string } {
  const { score, delinquencies } = report.credit;
  let status: SectionStatus = "GREEN";
  if (score >= CONFIG.scoring.creditGreen && delinquencies <= 0) status = "GREEN";
  else if (score < CONFIG.scoring.creditYellowMin || delinquencies >= 3) status = "RED";
  else status = "YELLOW";
  const explanation = `Score ${score} with ${delinquencies} past-due account${delinquencies === 1 ? "" : "s"}.`;
  return { status, explanation };
}

export function scoreCriminal(report: NormalizedReport): { status: SectionStatus; explanation: string } {
  const { recordsFound } = report.criminal;
  if (recordsFound === 0) return { status: "GREEN", explanation: "No recent criminal records found in searched databases." };
  return { status: "YELLOW", explanation: `${recordsFound} criminal record(s) found. Review details.` };
}

export function scoreEvictions(report: NormalizedReport): { status: SectionStatus; explanation: string } {
  const { recordsFound, items } = report.evictions;
  if (recordsFound === 0) return { status: "GREEN", explanation: "No eviction records found in the last 7 years." };
  const latest = items?.[0];
  const latestDesc = latest ? `${latest.jurisdiction} on ${latest.date}` : "unknown date";
  return { status: "RED", explanation: `${recordsFound} eviction${recordsFound === 1 ? "" : "s"} found. Most recent: ${latestDesc}.` };
}

export function scoreEmployment(report: NormalizedReport, rentAmount?: number): { status: SectionStatus; explanation: string } {
  const { verified, incomeMonthly } = report.employment;
  if (!verified) return { status: "RED", explanation: "Employment not verified." };
  if (!rentAmount || !incomeMonthly) return { status: "YELLOW", explanation: "Employment verified. Income missing to assess affordability." };
  const ratio = incomeMonthly / rentAmount;
  const status: SectionStatus = ratio >= CONFIG.incomeToRentThreshold ? "GREEN" : "YELLOW";
  const explanation = `Employment verified. Reported income suggests ${ratio.toFixed(1)}x rent.`;
  return { status, explanation };
}

export function overallStatus(statuses: SectionStatus[]): SectionStatus {
  if (statuses.includes("RED")) return "RED";
  if (statuses.includes("YELLOW")) return "YELLOW";
  return "GREEN";
}
