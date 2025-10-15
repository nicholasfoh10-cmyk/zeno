import { NextRequest, NextResponse } from 'next/server'
import { type NormalizedReport } from '@/lib/scoring'

const mockReports: Record<string, NormalizedReport> = {
  sample1: {
    identity: { verified: true, notes: "Name, DOB match SSN trace" },
    credit: {
      score: 640,
      delinquencies: 1,
      publicRecords: 0,
      totalDebt: 8200,
      utilizationPct: 38
    },
    criminal: {
      recordsFound: 0,
      recent: []
    },
    evictions: {
      recordsFound: 1,
      items: [
        { date: "2019-04-12", jurisdiction: "Queens, NY", caseNo: "EV-2019-332" }
      ]
    },
    employment: {
      verified: true,
      employer: "ABC Corp",
      incomeMonthly: 4700
    },
    meta: {
      reportDate: "2025-10-15",
      jurisdictionsSearched: ["NY State", "National"],
      coverageNotes: "Some county records may be delayed"
    }
  },
  sample2: {
    identity: { verified: true, notes: "Name, DOB match SSN trace" },
    credit: {
      score: 750,
      delinquencies: 0,
      publicRecords: 0,
      totalDebt: 12000,
      utilizationPct: 25
    },
    criminal: {
      recordsFound: 0,
      recent: []
    },
    evictions: {
      recordsFound: 0,
      items: []
    },
    employment: {
      verified: true,
      employer: "Tech Solutions Inc",
      incomeMonthly: 6500
    },
    meta: {
      reportDate: "2025-10-15",
      jurisdictionsSearched: ["CA State", "National"],
      coverageNotes: "Some county records may be delayed"
    }
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  
  if (!id || !mockReports[id]) {
    return NextResponse.json({ error: 'Invalid or missing report ID' }, { status: 400 })
  }
  
  return NextResponse.json(mockReports[id])
}
