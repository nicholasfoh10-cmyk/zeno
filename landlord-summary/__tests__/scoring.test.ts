import { computeSummary, NormalizedReport } from "@/lib/scoring";

describe("Scoring Engine", () => {
  const baseReport: NormalizedReport = {
    identity: {
      verified: true,
      notes: "Name and DOB match SSN trace",
    },
    credit: {
      score: 720,
      delinquencies: 0,
      publicRecords: 0,
      totalDebt: 5000,
      utilizationPct: 20,
    },
    criminal: {
      recordsFound: 0,
      recent: [],
    },
    evictions: {
      recordsFound: 0,
      items: [],
    },
    employment: {
      verified: true,
      employer: "ABC Corp",
      incomeMonthly: 5000,
    },
    meta: {
      reportDate: "2025-10-15",
      jurisdictionsSearched: ["National"],
      coverageNotes: "All records searched",
    },
  };

  test("should return GREEN overall for perfect record", () => {
    const summary = computeSummary(baseReport);
    expect(summary.overall).toBe("GREEN");
    expect(summary.sections.identity.status).toBe("GREEN");
    expect(summary.sections.credit.status).toBe("GREEN");
    expect(summary.sections.criminal.status).toBe("GREEN");
    expect(summary.sections.evictions.status).toBe("GREEN");
    expect(summary.sections.employment.status).toBe("GREEN");
  });

  test("should return YELLOW for low credit score", () => {
    const report = {
      ...baseReport,
      credit: { ...baseReport.credit, score: 650 },
    };
    const summary = computeSummary(report);
    expect(summary.sections.credit.status).toBe("YELLOW");
    expect(summary.overall).toBe("YELLOW");
  });

  test("should return RED for very low credit score", () => {
    const report = {
      ...baseReport,
      credit: { ...baseReport.credit, score: 600 },
    };
    const summary = computeSummary(report);
    expect(summary.sections.credit.status).toBe("RED");
    expect(summary.overall).toBe("RED");
  });

  test("should return RED for multiple delinquencies", () => {
    const report = {
      ...baseReport,
      credit: { ...baseReport.credit, delinquencies: 3 },
    };
    const summary = computeSummary(report);
    expect(summary.sections.credit.status).toBe("RED");
  });

  test("should return RED for recent evictions", () => {
    const report = {
      ...baseReport,
      evictions: {
        recordsFound: 1,
        items: [
          {
            date: "2023-01-15",
            jurisdiction: "Queens, NY",
            caseNo: "EV-2023-001",
          },
        ],
      },
    };
    const summary = computeSummary(report);
    expect(summary.sections.evictions.status).toBe("RED");
    expect(summary.overall).toBe("RED");
  });

  test("should return GREEN for old evictions (>7 years)", () => {
    const report = {
      ...baseReport,
      evictions: {
        recordsFound: 1,
        items: [
          {
            date: "2015-01-15",
            jurisdiction: "Queens, NY",
            caseNo: "EV-2015-001",
          },
        ],
      },
    };
    const summary = computeSummary(report);
    expect(summary.sections.evictions.status).toBe("GREEN");
  });

  test("should return RED for unverified employment", () => {
    const report = {
      ...baseReport,
      employment: {
        ...baseReport.employment,
        verified: false,
      },
    };
    const summary = computeSummary(report);
    expect(summary.sections.employment.status).toBe("RED");
  });

  test("should consider income-to-rent ratio when rent provided", () => {
    const monthlyRent = 2000;
    const summary = computeSummary(baseReport, monthlyRent);
    expect(summary.sections.employment.status).toBe("GREEN");
    expect(summary.sections.employment.explanation).toContain("2.5x");
  });

  test("should return YELLOW for low income-to-rent ratio", () => {
    const report = {
      ...baseReport,
      employment: {
        ...baseReport.employment,
        incomeMonthly: 2000,
      },
    };
    const monthlyRent = 1000;
    const summary = computeSummary(report, monthlyRent);
    expect(summary.sections.employment.status).toBe("YELLOW");
  });

  test("should include all required notes", () => {
    const summary = computeSummary(baseReport);
    expect(summary.notes.length).toBeGreaterThan(0);
    expect(
      summary.notes.some((note) => note.includes("informational"))
    ).toBeTruthy();
  });
});
