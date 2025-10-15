import pdf from 'pdf-parse'
import { type NormalizedReport } from './scoring'

export async function parsePdf(buffer: Buffer): Promise<NormalizedReport> {
  try {
    const data = await pdf(buffer)
    const text = data.text
    
    // Extract credit score
    const creditScoreMatch = text.match(/Credit Score:\s*(\d{3})/i)
    const creditScore = creditScoreMatch ? parseInt(creditScoreMatch[1]) : 0
    
    // Extract delinquencies
    const delinquenciesMatch = text.match(/Delinquencies?:\s*(\d+)/i)
    const delinquencies = delinquenciesMatch ? parseInt(delinquenciesMatch[1]) : 0
    
    // Extract public records
    const publicRecordsMatch = text.match(/Public Records?:\s*(\d+)/i)
    const publicRecords = publicRecordsMatch ? parseInt(publicRecordsMatch[1]) : 0
    
    // Extract total debt
    const totalDebtMatch = text.match(/Total Debt:\s*\$?([\d,]+)/i)
    const totalDebt = totalDebtMatch ? parseInt(totalDebtMatch[1].replace(/,/g, '')) : 0
    
    // Extract utilization percentage
    const utilizationMatch = text.match(/Utilization:\s*(\d+)%/i)
    const utilizationPct = utilizationMatch ? parseInt(utilizationMatch[1]) : 0
    
    // Extract evictions
    const evictionsMatch = text.match(/Evictions? Found:\s*(\d+)/i)
    const evictionsFound = evictionsMatch ? parseInt(evictionsMatch[1]) : 0
    
    // Extract employment info
    const employerMatch = text.match(/Employment:\s*Employer:\s*([^\n]+)/i)
    const employer = employerMatch ? employerMatch[1].trim() : 'Unknown'
    
    const incomeMatch = text.match(/Monthly Income:\s*\$?([\d,]+)/i)
    const incomeMonthly = incomeMatch ? parseInt(incomeMatch[1].replace(/,/g, '')) : 0
    
    // Extract identity verification
    const identityVerified = text.toLowerCase().includes('identity verified') || 
                           text.toLowerCase().includes('name verified')
    
    // Extract criminal records
    const criminalMatch = text.match(/Criminal Records? Found:\s*(\d+)/i)
    const criminalFound = criminalMatch ? parseInt(criminalMatch[1]) : 0
    
    // For MVP, create a basic normalized report
    return {
      identity: {
        verified: identityVerified,
        notes: identityVerified ? "Name, DOB match SSN trace" : "Identity verification failed"
      },
      credit: {
        score: creditScore,
        delinquencies,
        publicRecords,
        totalDebt,
        utilizationPct
      },
      criminal: {
        recordsFound: criminalFound,
        recent: [] // Would need more complex parsing for dates/types
      },
      evictions: {
        recordsFound: evictionsFound,
        items: [] // Would need more complex parsing for dates/jurisdictions
      },
      employment: {
        verified: employer !== 'Unknown',
        employer,
        incomeMonthly
      },
      meta: {
        reportDate: new Date().toISOString().split('T')[0],
        jurisdictionsSearched: ['National'],
        coverageNotes: 'Some county records may be delayed'
      }
    }
  } catch (error) {
    console.error('Error parsing PDF:', error)
    throw new Error('Failed to parse PDF')
  }
}
