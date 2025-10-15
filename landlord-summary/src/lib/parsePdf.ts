import pdf from 'pdf-parse'

export interface NormalizedReport {
  identity: {
    verified: boolean
    notes: string
  }
  credit: {
    score: number
    delinquencies: number
    publicRecords: number
    totalDebt: number
    utilizationPct: number
  }
  criminal: {
    recordsFound: number
    recent: Array<{
      date: string
      type: string
      jurisdiction: string
    }>
  }
  evictions: {
    recordsFound: number
    items: Array<{
      date: string
      jurisdiction: string
      caseNo: string
    }>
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

export async function parsePdfToNormalized(buffer: Buffer): Promise<NormalizedReport> {
  const data = await pdf(buffer)
  const text = data.text

  // Basic regex parsing for MVP
  const creditScoreMatch = text.match(/Credit Score:\s*(\d{3})/i)
  const delinquenciesMatch = text.match(/Delinquencies?:\s*(\d+)/i)
  const evictionsMatch = text.match(/Evictions? Found:\s*(\d+)/i)
  const employerMatch = text.match(/Employment:\s*Employer:\s*([^\n]+)/i)
  const incomeMatch = text.match(/Monthly Income:\s*\$?(\d+(?:,\d{3})*)/i)
  const identityMatch = text.match(/Identity:\s*(Verified|Not Verified|Partial)/i)

  // Extract eviction details
  const evictionItems: Array<{ date: string; jurisdiction: string; caseNo: string }> = []
  const evictionPattern = /Eviction:\s*(\d{4}-\d{2}-\d{2})\s*([^,]+),?\s*Case:\s*([^\n]+)/gi
  let evictionMatch
  while ((evictionMatch = evictionPattern.exec(text)) !== null) {
    evictionItems.push({
      date: evictionMatch[1],
      jurisdiction: evictionMatch[2].trim(),
      caseNo: evictionMatch[3].trim()
    })
  }

  // Extract criminal records
  const criminalItems: Array<{ date: string; type: string; jurisdiction: string }> = []
  const criminalPattern = /Criminal:\s*(\d{4}-\d{2}-\d{2})\s*([^,]+),?\s*([^\n]+)/gi
  let criminalMatch
  while ((criminalMatch = criminalPattern.exec(text)) !== null) {
    criminalItems.push({
      date: criminalMatch[1],
      type: criminalMatch[2].trim(),
      jurisdiction: criminalMatch[3].trim()
    })
  }

  return {
    identity: {
      verified: identityMatch ? identityMatch[1].toLowerCase() === 'verified' : false,
      notes: identityMatch ? `Identity ${identityMatch[1].toLowerCase()}` : "Identity verification status unclear"
    },
    credit: {
      score: creditScoreMatch ? parseInt(creditScoreMatch[1]) : 0,
      delinquencies: delinquenciesMatch ? parseInt(delinquenciesMatch[1]) : 0,
      publicRecords: 0, // Would need more sophisticated parsing
      totalDebt: 0, // Would need more sophisticated parsing
      utilizationPct: 0 // Would need more sophisticated parsing
    },
    criminal: {
      recordsFound: criminalItems.length,
      recent: criminalItems
    },
    evictions: {
      recordsFound: evictionItems.length,
      items: evictionItems
    },
    employment: {
      verified: !!employerMatch,
      employer: employerMatch ? employerMatch[1].trim() : "",
      incomeMonthly: incomeMatch ? parseInt(incomeMatch[1].replace(/,/g, '')) : 0
    },
    meta: {
      reportDate: new Date().toISOString().split('T')[0],
      jurisdictionsSearched: ["National", "State"],
      coverageNotes: "Some county records may be delayed"
    }
  }
}