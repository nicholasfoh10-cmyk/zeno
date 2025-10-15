import { generateSummary } from '../lib/scoring'
import type { NormalizedReport } from '../lib/scoring'

describe('Scoring Engine', () => {
  const mockReport: NormalizedReport = {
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
  }

  test('should generate correct summary for mixed results', () => {
    const summary = generateSummary(mockReport, 2000) // $2000 rent

    expect(summary.overall).toBe('YELLOW')
    expect(summary.sections.identity.status).toBe('GREEN')
    expect(summary.sections.credit.status).toBe('YELLOW')
    expect(summary.sections.criminal.status).toBe('GREEN')
    expect(summary.sections.evictions.status).toBe('GREEN') // 2019 eviction is >7 years old
    expect(summary.sections.employment.status).toBe('YELLOW') // Income ratio 2.35 < 2.5 threshold
  })

  test('should handle all green results', () => {
    const allGreenReport: NormalizedReport = {
      ...mockReport,
      credit: { ...mockReport.credit, score: 750, delinquencies: 0 },
      evictions: { recordsFound: 0, items: [] },
      employment: { ...mockReport.employment, incomeMonthly: 5000 } // Increase income to meet 2.5x threshold
    }

    const summary = generateSummary(allGreenReport, 2000)
    expect(summary.overall).toBe('GREEN')
  })

  test('should handle all red results', () => {
    const allRedReport: NormalizedReport = {
      ...mockReport,
      identity: { verified: false, notes: "Identity verification failed" },
      credit: { ...mockReport.credit, score: 580, delinquencies: 3 },
      criminal: { recordsFound: 1, recent: [{ date: "2024-01-15", type: "Assault", jurisdiction: "NYC" }] },
      evictions: { recordsFound: 2, items: [{ date: "2023-06-01", jurisdiction: "Brooklyn, NY", caseNo: "EV-2023-123" }] },
      employment: { verified: false, employer: "Unknown", incomeMonthly: 0 }
    }

    const summary = generateSummary(allRedReport, 2000)
    expect(summary.overall).toBe('RED')
  })
})
