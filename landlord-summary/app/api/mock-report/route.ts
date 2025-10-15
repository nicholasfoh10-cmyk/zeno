import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id") || "sample1";

  const base = {
    identity: { verified: true, notes: "Name, DOB match SSN trace" },
    credit: { score: 640, delinquencies: 1, publicRecords: 0, totalDebt: 8200, utilizationPct: 38 },
    criminal: { recordsFound: 0, recent: [] },
    evictions: { recordsFound: 0, items: [] },
    employment: { verified: true, employer: "ABC Corp", incomeMonthly: 4700 },
    meta: { reportDate: new Date().toISOString().slice(0, 10), jurisdictionsSearched: ["NY State", "National"], coverageNotes: "Some county records may be delayed" },
  };

  const redEvictionYellowCredit = {
    ...base,
    credit: { ...base.credit, score: 640, delinquencies: 1 },
    evictions: { recordsFound: 1, items: [{ date: "2019-04-12", jurisdiction: "Queens, NY", caseNo: "EV-2019-332" }] },
  };

  const allGreen = {
    identity: { verified: true, notes: "Verified" },
    credit: { score: 720, delinquencies: 0, publicRecords: 0, totalDebt: 1000, utilizationPct: 12 },
    criminal: { recordsFound: 0, recent: [] },
    evictions: { recordsFound: 0, items: [] },
    employment: { verified: true, employer: "XYZ Inc", incomeMonthly: 6000 },
    meta: { reportDate: new Date().toISOString().slice(0, 10), jurisdictionsSearched: ["NY State", "National"], coverageNotes: "" },
  };

  const data = id === "sample2" ? allGreen : redEvictionYellowCredit;
  return NextResponse.json(data);
}
