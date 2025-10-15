import { CONFIG, NormalizedReport, TrafficLight } from "./config";

export function scoreIdentity(report: NormalizedReport): TrafficLight {
  return report.identity.verified ? "GREEN" : "RED";
}

export function scoreCredit(report: NormalizedReport): TrafficLight {
  const { score, delinquencies } = report.credit;
  if (score >= CONFIG.scoring.creditGreen && delinquencies <= 0) return "GREEN";
  if (score < CONFIG.scoring.creditYellowMin || delinquencies >= 3) return "RED";
  return "YELLOW";
}

export function scoreCriminal(report: NormalizedReport): TrafficLight {
  if (report.criminal.recordsFound === 0) return "GREEN";
  // Simplified: recent <3 years = RED, otherwise YELLOW
  const threeYearsAgo = new Date();
  threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);
  const hasRecent = (report.criminal.recent || []).some((x) => new Date(x.date) > threeYearsAgo);
  return hasRecent ? "RED" : "YELLOW";
}

export function scoreEvictions(report: NormalizedReport): TrafficLight {
  if (report.evictions.recordsFound <= 0) return "GREEN";
  // Any eviction in last 7 years = RED
  const sevenYearsAgo = new Date();
  sevenYearsAgo.setFullYear(sevenYearsAgo.getFullYear() - 7);
  const hasRecent = (report.evictions.items || []).some((x) => new Date(x.date) > sevenYearsAgo);
  return hasRecent ? "RED" : "GREEN"; // Assume older than 7 years not counted
}

export function scoreEmployment(report: NormalizedReport, rentMonthly: number): TrafficLight {
  if (!report.employment.verified) return "RED";
  const income = report.employment.incomeMonthly || 0;
  const incomeToRent = rentMonthly > 0 ? income / rentMonthly : 0;
  if (incomeToRent >= CONFIG.incomeToRentThreshold) return "GREEN";
  return "YELLOW";
}

export function combineOverall(statuses: TrafficLight[]): TrafficLight {
  if (statuses.includes("RED")) return "RED";
  if (statuses.includes("YELLOW")) return "YELLOW";
  return "GREEN";
}
