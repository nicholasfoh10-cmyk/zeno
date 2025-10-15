import { CONFIG, type Status, type SectionStatus, type SummaryJson } from './config'

export interface NormalizedReport {
  identity: { verified: boolean; notes: string }
  credit: {
    score: number
    delinquencies: number
    publicRecords: number
    totalDebt: number
    utilizationPct: number
  }
  criminal: {
    recordsFound: number
    recent: Array<{ date: string; type: string; jurisdiction: string }>
  }
  evictions: {
    recordsFound: number
    items: Array<{ date: string; jurisdiction: string; caseNo: string }>
  }
  employment: {
    verified: boolean
    employer: string
    incomeMonthly: number
  }
  meta: {
    reportDate: string
    jurisdictionsSearched: string[]
    coverageNotes: string
  }
}

export function scoreIdentity(identity: NormalizedReport['identity']): SectionStatus {
  if (identity.verified) {
    return {
      status: "GREEN",
      explanation: "Identity verified. Name and date of birth match official records. No discrepancies flagged."
    }
  }
  return {
    status: "RED",
    explanation: "Identity verification failed. Name or date of birth does not match official records."
  }
}

export function scoreCredit(credit: NormalizedReport['credit']): SectionStatus {
  const { score, delinquencies } = credit
  
  if (score >= CONFIG.scoring.creditGreen) {
    return {
      status: "GREEN",
      explanation: `Credit score ${score} with ${delinquencies} past-due account(s). Overall credit looks excellent for on-time payments.`
    }
  }
  
  if (score >= CONFIG.scoring.creditYellowMin && delinquencies <= 2) {
    return {
      status: "YELLOW",
      explanation: `Credit score ${score} with ${delinquencies} past-due account(s). Overall credit looks fair for on-time payments.`
    }
  }
  
  return {
    status: "RED",
    explanation: `Credit score ${score} with ${delinquencies} past-due account(s). Credit history shows significant concerns.`
  }
}

export function scoreCriminal(criminal: NormalizedReport['criminal']): SectionStatus {
  const { recordsFound, recent } = criminal
  const now = new Date()
  const currentYear = now.getFullYear()
  const recentThresholdYear = currentYear - CONFIG.scoring.criminalRecentYears + 1
  
  const recentRecords = recent.filter(record => {
    const recordDate = new Date(record.date)
    const recordYear = recordDate.getFullYear()
    return recordYear > recentThresholdYear
  })
  
  const violentRecords = recentRecords.filter(record => 
    record.type.toLowerCase().includes('violent') || 
    record.type.toLowerCase().includes('assault') ||
    record.type.toLowerCase().includes('battery')
  )
  
  if (recordsFound === 0) {
    return {
      status: "GREEN",
      explanation: "No criminal records found in the databases we searched in the last 7 years. Some jurisdictions may not report digitally."
    }
  }
  
  if (violentRecords.length > 0) {
    return {
      status: "RED",
      explanation: `${recordsFound} criminal record(s) found, including recent violent offenses. Most recent: ${recentRecords[0]?.jurisdiction} on ${recentRecords[0]?.date}.`
    }
  }
  
  if (recentRecords.length > 0) {
    return {
      status: "YELLOW",
      explanation: `${recordsFound} criminal record(s) found, including recent non-violent offenses. Most recent: ${recentRecords[0]?.jurisdiction} on ${recentRecords[0]?.date}.`
    }
  }
  
  return {
    status: "GREEN",
    explanation: `${recordsFound} criminal record(s) found, but all are older than ${CONFIG.scoring.criminalRecentYears} years. No recent concerns.`
  }
}

export function scoreEvictions(evictions: NormalizedReport['evictions']): SectionStatus {
  const { recordsFound, items } = evictions
  const now = new Date()
  const currentYear = now.getFullYear()
  const recentThresholdYear = currentYear - CONFIG.scoring.evictionRecentYears + 1
  
  const recentEvictions = items.filter(item => {
    const evictionDate = new Date(item.date)
    const evictionYear = evictionDate.getFullYear()
    return evictionYear > recentThresholdYear
  })
  
  if (recordsFound === 0) {
    return {
      status: "GREEN",
      explanation: "No eviction records found in the databases we searched."
    }
  }
  
  if (recentEvictions.length > 0) {
    return {
      status: "RED",
      explanation: `${recordsFound} eviction record(s) found. Most recent: ${recentEvictions[0]?.jurisdiction} on ${recentEvictions[0]?.date}.`
    }
  }
  
  return {
    status: "GREEN",
    explanation: `${recordsFound} eviction record(s) found, but all are older than ${CONFIG.scoring.evictionRecentYears} years. No recent concerns.`
  }
}

export function scoreEmployment(employment: NormalizedReport['employment'], rentAmount?: number): SectionStatus {
  const { verified, employer, incomeMonthly } = employment
  
  if (!verified) {
    return {
      status: "RED",
      explanation: "Employment could not be verified. Unable to confirm current employment status."
    }
  }
  
  if (!rentAmount) {
    return {
      status: "YELLOW",
      explanation: `Employment verified at ${employer}. Monthly income reported as $${incomeMonthly.toLocaleString()}.`
    }
  }
  
  const incomeToRentRatio = incomeMonthly / rentAmount
  
  if (incomeToRentRatio >= CONFIG.incomeToRentThreshold) {
    return {
      status: "GREEN",
      explanation: `Employment verified at ${employer}. Monthly income $${incomeMonthly.toLocaleString()} covers about ${incomeToRentRatio.toFixed(1)}x the listed rent.`
    }
  }
  
  return {
    status: "YELLOW",
    explanation: `Employment verified at ${employer}. Monthly income $${incomeMonthly.toLocaleString()} covers about ${incomeToRentRatio.toFixed(1)}x the listed rent.`
  }
}

export function computeOverallStatus(sections: SummaryJson['sections']): Status {
  const statuses = Object.values(sections).map(s => s.status)
  
  if (statuses.includes("RED")) return "RED"
  if (statuses.includes("YELLOW")) return "YELLOW"
  return "GREEN"
}

export function generateSummary(report: NormalizedReport, rentAmount?: number): SummaryJson {
  const identity = scoreIdentity(report.identity)
  const credit = scoreCredit(report.credit)
  const criminal = scoreCriminal(report.criminal)
  const evictions = scoreEvictions(report.evictions)
  const employment = scoreEmployment(report.employment, rentAmount)
  
  const sections = {
    identity,
    credit,
    criminal,
    evictions,
    employment
  }
  
  const overall = computeOverallStatus(sections)
  
  return {
    overall,
    sections,
    notes: [
      "Coverage can vary by county. Some records may not be included.",
      "This summary is informational and not legal advice."
    ]
  }
}
