import { buildSummary } from "@/lib/summarize";
import { NormalizedReport } from "@/lib/config";

test("summary combines section statuses and notes", () => {
  const report: NormalizedReport = {
    identity: { verified: true },
    credit: { score: 640, delinquencies: 1, publicRecords: 0, totalDebt: 0, utilizationPct: 0 },
    criminal: { recordsFound: 0, recent: [] },
    evictions: { recordsFound: 1, items: [{ date: "2019-01-01", jurisdiction: "Queens, NY" }] },
    employment: { verified: true, employer: "ABC", incomeMonthly: 5000 },
    meta: { reportDate: "2025-10-15" },
  };
  const summary = buildSummary(report, { rentMonthly: 2000 });
  expect(summary.sections.identity.status).toBeDefined();
  expect(summary.sections.credit.status).toBeDefined();
  expect(Array.isArray(summary.notes)).toBe(true);
});
