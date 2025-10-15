import { CONFIG } from "./config";

export type Status = "GREEN" | "YELLOW" | "RED";

export interface NormalizedReport {
  identity: {
    verified: boolean;
    notes: string;
  };
  credit: {
    score: number;
    delinquencies: number;
    publicRecords: number;
    totalDebt: number;
    utilizationPct: number;
  };
  criminal: {
    recordsFound: number;
    recent: Array<{
      date: string;
      type: string;
      jurisdiction: string;
    }>;
  };
  evictions: {
    recordsFound: number;
    items: Array<{
      date: string;
      jurisdiction: string;
      caseNo: string;
    }>;
  };
  employment: {
    verified: boolean;
    employer: string;
    incomeMonthly: number;
  };
  meta: {
    reportDate: string;
    jurisdictionsSearched: string[];
    coverageNotes: string;
  };
}

export interface SectionStatus {
  status: Status;
  explanation: string;
}

export interface SummaryResult {
  overall: Status;
  sections: {
    identity: SectionStatus;
    credit: SectionStatus;
    criminal: SectionStatus;
    evictions: SectionStatus;
    employment: SectionStatus;
  };
  notes: string[];
}

function scoreIdentity(identity: NormalizedReport["identity"]): SectionStatus {
  if (identity.verified) {
    return {
      status: "GREEN",
      explanation: `Identity verified. ${identity.notes}`,
    };
  }
  if (identity.notes.toLowerCase().includes("partial")) {
    return {
      status: "YELLOW",
      explanation: `Partial identity match. ${identity.notes}`,
    };
  }
  return {
    status: "RED",
    explanation: `Identity mismatch. ${identity.notes}`,
  };
}

function scoreCredit(credit: NormalizedReport["credit"]): SectionStatus {
  const { score, delinquencies } = credit;
  const { creditGreen, creditYellowMin } = CONFIG.scoring;

  if (score >= creditGreen && delinquencies === 0) {
    return {
      status: "GREEN",
      explanation: `Credit score ${score} with no delinquencies. Strong credit history.`,
    };
  }

  if (score < creditYellowMin || delinquencies >= 3) {
    return {
      status: "RED",
      explanation: `Credit score ${score} with ${delinquencies} past-due account(s). Credit needs attention.`,
    };
  }

  return {
    status: "YELLOW",
    explanation: `Credit score ${score} with ${delinquencies} past-due account(s). Overall credit looks fair for on-time payments.`,
  };
}

function scoreCriminal(criminal: NormalizedReport["criminal"]): SectionStatus {
  if (criminal.recordsFound === 0) {
    return {
      status: "GREEN",
      explanation:
        "No criminal records found in the databases we searched in the last 7 years. Some jurisdictions may not report digitally.",
    };
  }

  const now = new Date();
  const recentCutoff = new Date(
    now.getFullYear() - CONFIG.scoring.criminalRecentYears,
    now.getMonth(),
    now.getDate()
  );

  const hasViolent = criminal.recent.some((r) =>
    r.type.toLowerCase().includes("violent")
  );
  const hasRecent = criminal.recent.some(
    (r) => new Date(r.date) > recentCutoff
  );

  if (hasViolent || hasRecent) {
    return {
      status: "RED",
      explanation: `${criminal.recordsFound} criminal record(s) found. Recent or violent offenses require careful review.`,
    };
  }

  return {
    status: "YELLOW",
    explanation: `${criminal.recordsFound} non-violent criminal record(s) found, over ${CONFIG.scoring.criminalOldYears} years old.`,
  };
}

function scoreEvictions(evictions: NormalizedReport["evictions"]): SectionStatus {
  if (evictions.recordsFound === 0) {
    return {
      status: "GREEN",
      explanation: "No eviction records found in searched jurisdictions.",
    };
  }

  const now = new Date();
  const cutoffDate = new Date(
    now.getFullYear() - CONFIG.scoring.evictionYears,
    now.getMonth(),
    now.getDate()
  );

  const recentEvictions = evictions.items.filter(
    (item) => new Date(item.date) > cutoffDate
  );

  if (recentEvictions.length > 0) {
    const latest = evictions.items[0];
    return {
      status: "RED",
      explanation: `${evictions.recordsFound} eviction record(s) found. Most recent: ${latest.jurisdiction} on ${latest.date}.`,
    };
  }

  return {
    status: "GREEN",
    explanation: `${evictions.recordsFound} eviction record(s) found, but all are older than ${CONFIG.scoring.evictionYears} years.`,
  };
}

function scoreEmployment(
  employment: NormalizedReport["employment"],
  monthlyRent?: number
): SectionStatus {
  if (!employment.verified) {
    return {
      status: "RED",
      explanation: "Employment could not be verified.",
    };
  }

  if (!monthlyRent) {
    return {
      status: "GREEN",
      explanation: `Employer verified: ${employment.employer}. Estimated monthly income $${employment.incomeMonthly.toLocaleString()}.`,
    };
  }

  const ratio = employment.incomeMonthly / monthlyRent;

  if (ratio >= CONFIG.incomeToRentThreshold) {
    return {
      status: "GREEN",
      explanation: `Employment verified. Estimated monthly income $${employment.incomeMonthly.toLocaleString()}. That covers about ${ratio.toFixed(1)}x the listed rent.`,
    };
  }

  return {
    status: "YELLOW",
    explanation: `Employment verified, but income ($${employment.incomeMonthly.toLocaleString()}/month) is below ${CONFIG.incomeToRentThreshold}x the rent.`,
  };
}

function determineOverallStatus(sections: SummaryResult["sections"]): Status {
  const statuses = Object.values(sections).map((s) => s.status);

  if (statuses.includes("RED")) {
    return "RED";
  }
  if (statuses.includes("YELLOW")) {
    return "YELLOW";
  }
  return "GREEN";
}

export function computeSummary(
  report: NormalizedReport,
  monthlyRent?: number
): SummaryResult {
  const sections = {
    identity: scoreIdentity(report.identity),
    credit: scoreCredit(report.credit),
    criminal: scoreCriminal(report.criminal),
    evictions: scoreEvictions(report.evictions),
    employment: scoreEmployment(report.employment, monthlyRent),
  };

  const overall = determineOverallStatus(sections);

  const notes = [
    "Coverage can vary by county. Some records may not be included.",
    "This summary is informational and not legal advice.",
    "Use adverse action notices if you decline an applicant based on report findings.",
  ];

  return {
    overall,
    sections,
    notes,
  };
}
