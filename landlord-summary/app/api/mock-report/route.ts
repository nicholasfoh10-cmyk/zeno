import { NextRequest, NextResponse } from "next/server";

const mockReports: Record<string, any> = {
  sample1: {
    identity: {
      verified: true,
      notes: "Name, DOB match SSN trace",
    },
    credit: {
      score: 720,
      delinquencies: 0,
      publicRecords: 0,
      totalDebt: 5200,
      utilizationPct: 22,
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
      incomeMonthly: 5500,
    },
    meta: {
      reportDate: "2025-10-15",
      jurisdictionsSearched: ["NY State", "National"],
      coverageNotes: "All available records searched.",
    },
  },
  sample2: {
    identity: {
      verified: true,
      notes: "Name, DOB match SSN trace",
    },
    credit: {
      score: 640,
      delinquencies: 1,
      publicRecords: 0,
      totalDebt: 8200,
      utilizationPct: 38,
    },
    criminal: {
      recordsFound: 0,
      recent: [],
    },
    evictions: {
      recordsFound: 1,
      items: [
        {
          date: "2019-04-12",
          jurisdiction: "Queens, NY",
          caseNo: "EV-2019-332",
        },
      ],
    },
    employment: {
      verified: true,
      employer: "XYZ Inc",
      incomeMonthly: 4700,
    },
    meta: {
      reportDate: "2025-10-15",
      jurisdictionsSearched: ["NY State", "National"],
      coverageNotes: "Some county records may be delayed",
    },
  },
};

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const id = searchParams.get("id") || "sample1";

  const report = mockReports[id];

  if (!report) {
    return NextResponse.json(
      { error: "Mock report not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(report);
}
