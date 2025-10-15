import { CONFIG } from './config'

export type Status = 'GREEN' | 'YELLOW' | 'RED'

export interface IdentityData {
  verified: boolean
  notes: string
}

export interface CreditData {
  score: number
  delinquencies: number
  publicRecords: number
  totalDebt: number
  utilizationPct: number
}

export interface CriminalData {
  recordsFound: number
  recent: Array<{
    date: string
    type: string
    jurisdiction: string
  }>
}

export interface EvictionData {
  recordsFound: number
  items: Array<{
    date: string
    jurisdiction: string
    caseNo: string
  }>
}

export interface EmploymentData {
  verified: boolean
  employer: string
  incomeMonthly: number
}

export interface ReportData {
  identity: IdentityData
  credit: CreditData
  criminal: CriminalData
  evictions: EvictionData
  employment: EmploymentData
  meta: {
    reportDate: string
    jurisdictionsSearched: string[]
    coverageNotes: string
  }
}

export interface SectionSummary {
  status: Status
  explanation: string
}

export interface SummaryData {
  overall: Status
  sections: {
    identity: SectionSummary
    credit: SectionSummary
    criminal: SectionSummary
    evictions: SectionSummary
    employment: SectionSummary
  }
  notes: string[]
}

export function scoreIdentity(data: IdentityData): SectionSummary {
  if (data.verified) {
    return {
      status: 'GREEN',
      explanation: 'Identity verified. Name and date of birth match official records. No discrepancies flagged.'
    }
  } else {
    return {
      status: 'RED',
      explanation: 'Identity verification failed. Name or date of birth does not match official records.'
    }
  }
}

export function scoreCredit(data: CreditData): SectionSummary {
  const { score, delinquencies } = data
  
  if (score >= CONFIG.scoring.creditGreen && delinquencies === 0) {
    return {
      status: 'GREEN',
      explanation: `Credit score ${score} with no past-due accounts. Overall credit looks excellent for on-time payments.`
    }
  } else if (score >= CONFIG.scoring.creditYellowMin || (score >= 600 && delinquencies <= 2)) {
    return {
      status: 'YELLOW',
      explanation: `Credit score ${score} with ${delinquencies} past-due account(s). Overall credit looks fair for on-time payments.`
    }
  } else {
    return {
      status: 'RED',
      explanation: `Credit score ${score} with ${delinquencies} past-due account(s). Overall credit needs improvement for on-time payments.`
    }
  }
}

export function scoreCriminal(data: CriminalData): SectionSummary {
  const { recordsFound, recent } = data
  
  if (recordsFound === 0) {
    return {
      status: 'GREEN',
      explanation: 'No criminal records found in the databases we searched in the last 7 years. Some jurisdictions may not report digitally.'
    }
  }
  
  const violentRecent = recent.filter(record => {
    const recordDate = new Date(record.date)
    const threeYearsAgo = new Date()
    threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3)
    return recordDate > threeYearsAgo && (
      record.type.toLowerCase().includes('violent') ||
      record.type.toLowerCase().includes('assault') ||
      record.type.toLowerCase().includes('battery')
    )
  })
  
  if (violentRecent.length > 0) {
    return {
      status: 'RED',
      explanation: `${recordsFound} criminal record(s) found, including recent violent offenses. Most recent: ${recent[0]?.jurisdiction} on ${recent[0]?.date}.`
    }
  }
  
  return {
    status: 'YELLOW',
    explanation: `${recordsFound} criminal record(s) found. Most recent: ${recent[0]?.jurisdiction} on ${recent[0]?.date}. All records are non-violent and older than 3 years.`
  }
}

export function scoreEvictions(data: EvictionData, rentAmount?: number): SectionSummary {
  const { recordsFound, items } = data
  
  if (recordsFound === 0) {
    return {
      status: 'GREEN',
      explanation: 'No eviction records found in the databases we searched.'
    }
  }
  
  const recentEvictions = items.filter(item => {
    const evictionDate = new Date(item.date)
    const sevenYearsAgo = new Date()
    sevenYearsAgo.setFullYear(sevenYearsAgo.getFullYear() - 7)
    return evictionDate > sevenYearsAgo
  })
  
  if (recentEvictions.length > 0) {
    const latest = recentEvictions[0]
    return {
      status: 'RED',
      explanation: `${recentEvictions.length} eviction record(s) found in the last 7 years. Most recent: ${latest.jurisdiction} on ${latest.date}.`
    }
  }
  
  return {
    status: 'GREEN',
    explanation: `${recordsFound} eviction record(s) found, but all are older than 7 years.`
  }
}

export function scoreEmployment(data: EmploymentData, rentAmount?: number): SectionSummary {
  const { verified, employer, incomeMonthly } = data
  
  if (!verified) {
    return {
      status: 'RED',
      explanation: 'Employment could not be verified. Income information may be inaccurate.'
    }
  }
  
  if (!rentAmount) {
    return {
      status: 'GREEN',
      explanation: `Employment verified at ${employer}. Monthly income: $${incomeMonthly.toLocaleString()}.`
    }
  }
  
  const incomeToRentRatio = incomeMonthly / rentAmount
  const incomeToRentX = Math.round(incomeToRentRatio * 10) / 10
  
  if (incomeToRentRatio >= CONFIG.incomeToRentThreshold) {
    return {
      status: 'GREEN',
      explanation: `Employment verified at ${employer}. Monthly income $${incomeMonthly.toLocaleString()} covers about ${incomeToRentX}x the listed rent.`
    }
  } else {
    return {
      status: 'YELLOW',
      explanation: `Employment verified at ${employer}. Monthly income $${incomeMonthly.toLocaleString()} covers about ${incomeToRentX}x the listed rent.`
    }
  }
}

export function generateSummary(data: ReportData, rentAmount?: number): SummaryData {
  const identity = scoreIdentity(data.identity)
  const credit = scoreCredit(data.credit)
  const criminal = scoreCriminal(data.criminal)
  const evictions = scoreEvictions(data.evictions, rentAmount)
  const employment = scoreEmployment(data.employment, rentAmount)
  
  // Determine overall status
  const statuses = [identity.status, credit.status, criminal.status, evictions.status, employment.status]
  const redCount = statuses.filter(s => s === 'RED').length
  const yellowCount = statuses.filter(s => s === 'YELLOW').length
  
  let overall: Status = 'GREEN'
  if (redCount > 0) {
    overall = 'RED'
  } else if (yellowCount > 0) {
    overall = 'YELLOW'
  }
  
  return {
    overall,
    sections: {
      identity,
      credit,
      criminal,
      evictions,
      employment
    },
    notes: [
      'Coverage can vary by county. Some records may not be included.',
      'This summary is informational and not legal advice.'
    ]
  }
}
