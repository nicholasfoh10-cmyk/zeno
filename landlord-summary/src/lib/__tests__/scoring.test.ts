import { computeSummary } from '../scoring'
import { NormalizedReport } from '../parsePdf'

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

  describe('Identity Scoring', () => {
    it('should return GREEN for verified identity', () => {
      const summary = computeSummary(mockReport)
      expect(summary.sections.identity.status).toBe('GREEN')
      expect(summary.sections.identity.explanation).toContain('verified')
    })

    it('should return RED for unverified identity', () => {
      const reportWithUnverifiedIdentity = {
        ...mockReport,
        identity: { verified: false, notes: "Could not verify" }
      }
      const summary = computeSummary(reportWithUnverifiedIdentity)
      expect(summary.sections.identity.status).toBe('RED')
    })
  })

  describe('Credit Scoring', () => {
    it('should return GREEN for excellent credit', () => {
      const reportWithExcellentCredit = {
        ...mockReport,
        credit: { ...mockReport.credit, score: 750, delinquencies: 0 }
      }
      const summary = computeSummary(reportWithExcellentCredit)
      expect(summary.sections.credit.status).toBe('GREEN')
    })

    it('should return YELLOW for moderate credit', () => {
      const summary = computeSummary(mockReport) // 640 score, 1 delinquency
      expect(summary.sections.credit.status).toBe('YELLOW')
    })

    it('should return RED for poor credit', () => {
      const reportWithPoorCredit = {
        ...mockReport,
        credit: { ...mockReport.credit, score: 500, delinquencies: 3 }
      }
      const summary = computeSummary(reportWithPoorCredit)
      expect(summary.sections.credit.status).toBe('RED')
    })
  })

  describe('Criminal Scoring', () => {
    it('should return GREEN for no criminal records', () => {
      const summary = computeSummary(mockReport)
      expect(summary.sections.criminal.status).toBe('GREEN')
    })

    it('should return RED for recent criminal records', () => {
      const reportWithRecentCriminal = {
        ...mockReport,
        criminal: {
          recordsFound: 1,
          recent: [{ date: "2023-01-15", type: "Theft", jurisdiction: "NY" }]
        }
      }
      const summary = computeSummary(reportWithRecentCriminal)
      expect(summary.sections.criminal.status).toBe('RED')
    })

    it('should return YELLOW for old criminal records', () => {
      const reportWithOldCriminal = {
        ...mockReport,
        criminal: {
          recordsFound: 1,
          recent: [{ date: "2015-01-15", type: "Minor offense", jurisdiction: "NY" }]
        }
      }
      const summary = computeSummary(reportWithOldCriminal)
      expect(summary.sections.criminal.status).toBe('YELLOW')
    })
  })

  describe('Eviction Scoring', () => {
    it('should return GREEN for no evictions', () => {
      const reportWithNoEvictions = {
        ...mockReport,
        evictions: { recordsFound: 0, items: [] }
      }
      const summary = computeSummary(reportWithNoEvictions)
      expect(summary.sections.evictions.status).toBe('GREEN')
    })

    it('should return RED for recent evictions', () => {
      const summary = computeSummary(mockReport) // Has 2019 eviction
      expect(summary.sections.evictions.status).toBe('RED')
    })
  })

  describe('Employment Scoring', () => {
    it('should return GREEN for verified employment with good income ratio', () => {
      const summary = computeSummary(mockReport, 1500) // Income 4700, rent 1500 = 3.1x ratio
      expect(summary.sections.employment.status).toBe('GREEN')
    })

    it('should return YELLOW for verified employment with low income ratio', () => {
      const summary = computeSummary(mockReport, 2000) // Income 4700, rent 2000 = 2.35x ratio
      expect(summary.sections.employment.status).toBe('YELLOW')
    })

    it('should return RED for unverified employment', () => {
      const reportWithUnverifiedEmployment = {
        ...mockReport,
        employment: { ...mockReport.employment, verified: false }
      }
      const summary = computeSummary(reportWithUnverifiedEmployment)
      expect(summary.sections.employment.status).toBe('RED')
    })
  })

  describe('Overall Scoring', () => {
    it('should return RED overall if any section is RED', () => {
      const summary = computeSummary(mockReport) // Has RED eviction
      expect(summary.overall).toBe('RED')
    })

    it('should return YELLOW overall if no RED but has YELLOW', () => {
      const reportAllGreenExceptCredit = {
        ...mockReport,
        evictions: { recordsFound: 0, items: [] } // Remove RED eviction
      }
      const summary = computeSummary(reportAllGreenExceptCredit) // Still has YELLOW credit
      expect(summary.overall).toBe('YELLOW')
    })

    it('should return GREEN overall if all sections are GREEN', () => {
      const reportAllGreen = {
        ...mockReport,
        credit: { ...mockReport.credit, score: 750, delinquencies: 0 },
        evictions: { recordsFound: 0, items: [] }
      }
      const summary = computeSummary(reportAllGreen)
      expect(summary.overall).toBe('GREEN')
    })
  })

  describe('Summary Notes', () => {
    it('should include standard disclaimer notes', () => {
      const summary = computeSummary(mockReport)
      expect(summary.notes).toContain("Coverage can vary by county. Some records may not be included.")
      expect(summary.notes).toContain("This summary is informational and not legal advice.")
    })
  })
})