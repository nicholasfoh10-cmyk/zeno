import * as pdfParse from "pdf-parse";
import { NormalizedReport } from "./scoring";

const pdf = (pdfParse as any).default || pdfParse;

export async function parsePdfToReport(
  buffer: Buffer
): Promise<NormalizedReport> {
  const data = await pdf(buffer);
  const text = data.text;

  // Basic regex-based parsing for MVP
  // In production, you'd use more sophisticated parsing or structured data

  const creditScoreMatch = text.match(/Credit Score[:\s]+(\d{3})/i);
  const delinquenciesMatch = text.match(/Delinquencies[:\s]+(\d+)/i);
  const publicRecordsMatch = text.match(/Public Records[:\s]+(\d+)/i);
  const totalDebtMatch = text.match(/Total Debt[:\s]+\$?([\d,]+)/i);
  const utilizationMatch = text.match(/Utilization[:\s]+(\d+)%/i);

  const criminalRecordsMatch = text.match(/Criminal Records Found[:\s]+(\d+)/i);
  const evictionsFoundMatch = text.match(/Evictions? Found[:\s]+(\d+)/i);

  const employerMatch = text.match(/Employer[:\s]+([^\n]+)/i);
  const incomeMatch = text.match(/Monthly Income[:\s]+\$?([\d,]+)/i);

  const identityVerified = text.toLowerCase().includes("identity verified");

  return {
    identity: {
      verified: identityVerified,
      notes: identityVerified
        ? "Name and DOB match SSN trace"
        : "Verification pending",
    },
    credit: {
      score: creditScoreMatch ? parseInt(creditScoreMatch[1]) : 650,
      delinquencies: delinquenciesMatch ? parseInt(delinquenciesMatch[1]) : 0,
      publicRecords: publicRecordsMatch ? parseInt(publicRecordsMatch[1]) : 0,
      totalDebt: totalDebtMatch
        ? parseInt(totalDebtMatch[1].replace(/,/g, ""))
        : 0,
      utilizationPct: utilizationMatch ? parseInt(utilizationMatch[1]) : 0,
    },
    criminal: {
      recordsFound: criminalRecordsMatch
        ? parseInt(criminalRecordsMatch[1])
        : 0,
      recent: [],
    },
    evictions: {
      recordsFound: evictionsFoundMatch ? parseInt(evictionsFoundMatch[1]) : 0,
      items: [],
    },
    employment: {
      verified: !!employerMatch,
      employer: employerMatch ? employerMatch[1].trim() : "Not verified",
      incomeMonthly: incomeMatch
        ? parseInt(incomeMatch[1].replace(/,/g, ""))
        : 0,
    },
    meta: {
      reportDate: new Date().toISOString().split("T")[0],
      jurisdictionsSearched: ["National"],
      coverageNotes: "Parsed from PDF. Some details may be incomplete.",
    },
  };
}
