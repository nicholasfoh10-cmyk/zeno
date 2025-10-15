export const CONFIG = {
  incomeToRentThreshold: 2.5,
  scoring: { creditGreen: 700, creditYellowMin: 630 },
  supportEmail: process.env.SUPPORT_EMAIL || "support@example.com",
};

export type TrafficLight = "GREEN" | "YELLOW" | "RED";

export type NormalizedReport = {
  identity: { verified: boolean; notes?: string };
  credit: {
    score: number;
    delinquencies: number;
    publicRecords: number;
    totalDebt: number;
    utilizationPct: number;
  };
  criminal: { recordsFound: number; recent: Array<{ date: string; type?: string }> };
  evictions: {
    recordsFound: number;
    items: Array<{ date: string; jurisdiction: string; caseNo?: string }>;
  };
  employment: { verified: boolean; employer?: string; incomeMonthly?: number };
  meta: {
    reportDate: string;
    jurisdictionsSearched?: string[];
    coverageNotes?: string;
  };
};

export type SectionSummary = { status: TrafficLight; explanation: string };

export type SummaryJson = {
  overall: TrafficLight;
  sections: {
    identity: SectionSummary;
    credit: SectionSummary;
    criminal: SectionSummary;
    evictions: SectionSummary;
    employment: SectionSummary;
  };
  notes: string[];
};
