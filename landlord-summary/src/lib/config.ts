export const CONFIG = {
  incomeToRentThreshold: 2.5,
  scoring: { 
    creditGreen: 700, 
    creditYellowMin: 630,
    criminalRecentYears: 3,
    evictionRecentYears: 7
  },
  supportEmail: "support@example.com"
} as const

export type Status = "GREEN" | "YELLOW" | "RED"

export interface SectionStatus {
  status: Status
  explanation: string
}

export interface SummaryJson {
  overall: Status
  sections: {
    identity: SectionStatus
    credit: SectionStatus
    criminal: SectionStatus
    evictions: SectionStatus
    employment: SectionStatus
  }
  notes: string[]
}
