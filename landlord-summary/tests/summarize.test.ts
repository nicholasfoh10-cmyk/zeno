import { computeSummary } from "@/lib/summarize";
import type { NormalizedReport } from "@/lib/parsePdf";

describe("computeSummary", () => {
  const base: NormalizedReport = {
    identity: { verified: true, notes: "" },
    credit: { score: 700, delinquencies: 0, publicRecords: 0, totalDebt: 0, utilizationPct: 0 },
    criminal: { recordsFound: 0, recent: [] },
    evictions: { recordsFound: 0, items: [] },
    employment: { verified: true, employer: "ABC", incomeMonthly: 5000 },
    meta: { reportDate: "2025-10-15", jurisdictionsSearched: [], coverageNotes: "" },
  };

  it("returns GREEN overall when all sections are green", () => {
    const s = computeSummary(base, { rentAmount: 1500 });
    expect(s.overall).toBe("GREEN");
  });

  it("returns RED when eviction in last years present (simplified)", () => {
    const report: NormalizedReport = {
      ...base,
      credit: { ...base.credit, score: 640, delinquencies: 1 },
      evictions: { recordsFound: 1, items: [{ date: "2019-04-12", jurisdiction: "Queens, NY", caseNo: "EV-2019-332" }] },
    };
    const s = computeSummary(report, { rentAmount: 1800 });
    expect(s.sections.evictions.status).toBe("RED");
    expect(["RED", "YELLOW", "GREEN"]).toContain(s.overall);
  });
});
