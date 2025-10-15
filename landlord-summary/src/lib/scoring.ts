import { NormalizedReport } from './parsePdf'
import { CONFIG } from './config'

export type StatusColor = 'GREEN' | 'YELLOW' | 'RED'

export interface SectionSummary {
  status: StatusColor
  explanation: string
}

export interface FullSummary {
  overall: StatusColor
  sections: {
    identity: SectionSummary
    credit: SectionSummary
    criminal: SectionSummary
    evictions: SectionSummary
    employment: SectionSummary
  }
  notes: string[]
}

export function computeSummary(report: NormalizedReport, rentAmount?: number): FullSummary {
  const sections = {
    identity: scoreIdentity(report.identity),
    credit: scoreCredit(report.credit),
    criminal: scoreCriminal(report.criminal),
    evictions: scoreEvictions(report.evictions),
    employment: scoreEmployment(report.employment, rentAmount)
  }

  // Compute overall status
  const statusValues = Object.values(sections).map(s => s.status)
  let overall: StatusColor = 'GREEN'
  
  if (statusValues.includes('RED')) {
    overall = 'RED'
  } else if (statusValues.includes('YELLOW')) {
    overall = 'YELLOW'
  }

  return {
    overall,
    sections,
    notes: [
      "Coverage can vary by county. Some records may not be included.",
      "This summary is informational and not legal advice."
    ]
  }
}

function scoreIdentity(identity: { verified: boolean; notes: string }): SectionSummary {
  if (identity.verified) {
    return {
      status: 'GREEN',
      explanation: "Identity verified. Name and DOB match SSN trace."
    }
  }
  
  return {
    status: 'RED',
    explanation: "Identity verification failed or incomplete."
  }
}

function scoreCredit(credit: { score: number; delinquencies: number; publicRecords: number; totalDebt: number; utilizationPct: number }): SectionSummary {
  const { score, delinquencies } = credit
  
  if (score >= CONFIG.scoring.creditGreen && delinquencies === 0) {
    return {
      status: 'GREEN',
      explanation: `Excellent credit score ${score} with no past-due accounts.`
    }
  }
  
  if (score < CONFIG.scoring.creditYellowMin || delinquencies >= 3) {
    return {
      status: 'RED',
      explanation: `Credit score ${score} with ${delinquencies} past-due account(s). Credit needs attention.`
    }
  }
  
  return {
    status: 'YELLOW',
    explanation: `Credit score ${score} with ${delinquencies} past-due account(s). Generally acceptable credit.`
  }
}

function scoreCriminal(criminal: { recordsFound: number; recent: Array<{ date: string; type: string; jurisdiction: string }> }): SectionSummary {
  if (criminal.recordsFound === 0) {
    return {
      status: 'GREEN',
      explanation: "No recent criminal records found in searched databases."
    }
  }
  
  // Check for recent records (within 3 years)
  const threeYearsAgo = new Date()
  threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3)
  
  const recentRecords = criminal.recent.filter(record => {
    const recordDate = new Date(record.date)
    return recordDate > threeYearsAgo
  })
  
  if (recentRecords.length > 0) {
    return {
      status: 'RED',
      explanation: `${recentRecords.length} recent criminal record(s) found within the last 3 years.`
    }
  }
  
  return {
    status: 'YELLOW',
    explanation: `${criminal.recordsFound} older criminal record(s) found (over 3 years old).`
  }
}

function scoreEvictions(evictions: { recordsFound: number; items: Array<{ date: string; jurisdiction: string; caseNo: string }> }): SectionSummary {
  if (evictions.recordsFound === 0) {
    return {
      status: 'GREEN',
      explanation: "No eviction records found."
    }
  }
  
  // Check for evictions within 7 years
  const sevenYearsAgo = new Date()
  sevenYearsAgo.setFullYear(sevenYearsAgo.getFullYear() - 7)
  
  const recentEvictions = evictions.items.filter(eviction => {
    const evictionDate = new Date(eviction.date)
    return evictionDate > sevenYearsAgo
  })
  
  if (recentEvictions.length > 0) {
    const latest = recentEvictions[0]
    return {
      status: 'RED',
      explanation: `${recentEvictions.length} eviction record(s) found. Most recent: ${latest.jurisdiction} on ${latest.date}.`
    }
  }
  
  return {
    status: 'YELLOW',
    explanation: `${evictions.recordsFound} older eviction record(s) found (over 7 years old).`
  }
}

function scoreEmployment(employment: { verified: boolean; employer: string; incomeMonthly: number }, rentAmount?: number): SectionSummary {
  if (!employment.verified) {
    return {
      status: 'RED',
      explanation: "Employment could not be verified."
    }
  }
  
  if (!rentAmount) {
    return {
      status: 'GREEN',
      explanation: `Employment verified with ${employment.employer}. Monthly income $${employment.incomeMonthly.toLocaleString()}.`
    }
  }
  
  const incomeToRentRatio = employment.incomeMonthly / rentAmount
  
  if (incomeToRentRatio >= CONFIG.incomeToRentThreshold) {
    return {
      status: 'GREEN',
      explanation: `Employment verified. Reported income suggests good affordability (${incomeToRentRatio.toFixed(1)}x rent).`
    }
  }
  
  if (incomeToRentRatio >= 2.0) {
    return {
      status: 'YELLOW',
      explanation: `Employment verified but income is ${incomeToRentRatio.toFixed(1)}x rent (below ${CONFIG.incomeToRentThreshold}x threshold).`
    }
  }
  
  return {
    status: 'RED',
    explanation: `Employment verified but income is only ${incomeToRentRatio.toFixed(1)}x rent, which may indicate affordability concerns.`
  }
}