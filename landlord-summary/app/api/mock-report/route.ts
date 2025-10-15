import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id") || "sample1";

  const base = {
    identity: { verified: true, notes: "Name, DOB match SSN trace" },
    credit: {
      score: 640,
      delinquencies: 1,
      publicRecords: 0,
      totalDebt: 8200,
      utilizationPct: 38,
    },
    criminal: { recordsFound: 0, recent: [] },
    evictions: {
      recordsFound: 1,
      items: [
        { date: "2019-04-12", jurisdiction: "Queens, NY", caseNo: "EV-2019-332" },
      ],
    },
    employment: { verified: true, employer: "ABC Corp", incomeMonthly: 4700 },
    meta: {
      reportDate: new Date().toISOString().slice(0, 10),
      jurisdictionsSearched: ["NY State", "National"],
      coverageNotes: "Some county records may be delayed",
    },
  } as const;

  const allGreen = {
    ...base,
    credit: { ...base.credit, score: 730, delinquencies: 0 },
    evictions: { recordsFound: 0, items: [] },
  };

  const redEvictYellowCredit = base;

  const data = id === "sampleGreen" ? allGreen : redEvictYellowCredit;
  return NextResponse.json(data);
}
