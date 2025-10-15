import { Document, Page, Text, View, StyleSheet, Font, pdf } from '@react-pdf/renderer'
import React from 'react'
import { FullSummary } from './scoring'

// Register fonts (optional - using default for MVP)
// Font.register({
//   family: 'Inter',
//   src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2'
// })

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 40,
    fontSize: 11,
    fontFamily: 'Helvetica'
  },
  header: {
    marginBottom: 30,
    borderBottom: '2 solid #e5e7eb',
    paddingBottom: 20
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 4
  },
  section: {
    marginBottom: 20
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16
  },
  summaryCard: {
    width: '48%',
    border: '1 solid #e5e7eb',
    borderRadius: 6,
    padding: 16,
    marginBottom: 12
  },
  summaryCardWide: {
    width: '100%',
    border: '1 solid #e5e7eb',
    borderRadius: 6,
    padding: 16,
    marginBottom: 12
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937'
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 10,
    fontWeight: 'bold'
  },
  statusGreen: {
    backgroundColor: '#dcfce7',
    color: '#166534'
  },
  statusYellow: {
    backgroundColor: '#fef3c7',
    color: '#92400e'
  },
  statusRed: {
    backgroundColor: '#fee2e2',
    color: '#991b1b'
  },
  explanation: {
    fontSize: 11,
    color: '#4b5563',
    lineHeight: 1.4
  },
  notes: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 6
  },
  notesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8
  },
  noteItem: {
    fontSize: 10,
    color: '#6b7280',
    marginBottom: 4,
    paddingLeft: 8
  },
  footer: {
    marginTop: 30,
    paddingTop: 20,
    borderTop: '1 solid #e5e7eb',
    fontSize: 9,
    color: '#9ca3af'
  },
  disclaimer: {
    fontSize: 9,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 12
  }
})

interface PDFDocumentProps {
  applicantName: string
  propertyAddress?: string
  summary: FullSummary
  reportDate: string
  landlordName: string
}

const PDFDocument = ({ applicantName, propertyAddress, summary, reportDate, landlordName }: PDFDocumentProps) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Tenant Background Summary</Text>
        <Text style={styles.subtitle}>Applicant: {applicantName}</Text>
        {propertyAddress && <Text style={styles.subtitle}>Property: {propertyAddress}</Text>}
        <Text style={styles.subtitle}>Report Date: {reportDate}</Text>
        <Text style={styles.subtitle}>Prepared for: {landlordName}</Text>
      </View>

      {/* Overall Status */}
      <View style={styles.section}>
        <View style={[styles.cardHeader, { marginBottom: 16 }]}>
          <Text style={styles.sectionTitle}>Overall Assessment</Text>
          <View style={[
            styles.statusBadge,
            summary.overall === 'GREEN' ? styles.statusGreen :
            summary.overall === 'YELLOW' ? styles.statusYellow : styles.statusRed
          ]}>
            <Text>
              {summary.overall === 'GREEN' ? 'GOOD' :
               summary.overall === 'YELLOW' ? 'REVIEW' : 'CONCERN'}
            </Text>
          </View>
        </View>
      </View>

      {/* Summary Sections */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Detailed Assessment</Text>
        
        <View style={styles.summaryGrid}>
          {/* Identity */}
          <View style={styles.summaryCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Identity</Text>
              <View style={[
                styles.statusBadge,
                summary.sections.identity.status === 'GREEN' ? styles.statusGreen :
                summary.sections.identity.status === 'YELLOW' ? styles.statusYellow : styles.statusRed
              ]}>
                <Text>
                  {summary.sections.identity.status === 'GREEN' ? 'GOOD' :
                   summary.sections.identity.status === 'YELLOW' ? 'REVIEW' : 'CONCERN'}
                </Text>
              </View>
            </View>
            <Text style={styles.explanation}>{summary.sections.identity.explanation}</Text>
          </View>

          {/* Credit */}
          <View style={styles.summaryCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Credit</Text>
              <View style={[
                styles.statusBadge,
                summary.sections.credit.status === 'GREEN' ? styles.statusGreen :
                summary.sections.credit.status === 'YELLOW' ? styles.statusYellow : styles.statusRed
              ]}>
                <Text>
                  {summary.sections.credit.status === 'GREEN' ? 'GOOD' :
                   summary.sections.credit.status === 'YELLOW' ? 'REVIEW' : 'CONCERN'}
                </Text>
              </View>
            </View>
            <Text style={styles.explanation}>{summary.sections.credit.explanation}</Text>
          </View>

          {/* Criminal */}
          <View style={styles.summaryCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Criminal</Text>
              <View style={[
                styles.statusBadge,
                summary.sections.criminal.status === 'GREEN' ? styles.statusGreen :
                summary.sections.criminal.status === 'YELLOW' ? styles.statusYellow : styles.statusRed
              ]}>
                <Text>
                  {summary.sections.criminal.status === 'GREEN' ? 'GOOD' :
                   summary.sections.criminal.status === 'YELLOW' ? 'REVIEW' : 'CONCERN'}
                </Text>
              </View>
            </View>
            <Text style={styles.explanation}>{summary.sections.criminal.explanation}</Text>
          </View>

          {/* Evictions */}
          <View style={styles.summaryCard}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Evictions</Text>
              <View style={[
                styles.statusBadge,
                summary.sections.evictions.status === 'GREEN' ? styles.statusGreen :
                summary.sections.evictions.status === 'YELLOW' ? styles.statusYellow : styles.statusRed
              ]}>
                <Text>
                  {summary.sections.evictions.status === 'GREEN' ? 'GOOD' :
                   summary.sections.evictions.status === 'YELLOW' ? 'REVIEW' : 'CONCERN'}
                </Text>
              </View>
            </View>
            <Text style={styles.explanation}>{summary.sections.evictions.explanation}</Text>
          </View>
        </View>

        {/* Employment - Full Width */}
        <View style={styles.summaryCardWide}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Employment</Text>
            <View style={[
              styles.statusBadge,
              summary.sections.employment.status === 'GREEN' ? styles.statusGreen :
              summary.sections.employment.status === 'YELLOW' ? styles.statusYellow : styles.statusRed
            ]}>
              <Text>
                {summary.sections.employment.status === 'GREEN' ? 'GOOD' :
                 summary.sections.employment.status === 'YELLOW' ? 'REVIEW' : 'CONCERN'}
              </Text>
            </View>
          </View>
          <Text style={styles.explanation}>{summary.sections.employment.explanation}</Text>
        </View>
      </View>

      {/* Important Notes */}
      {summary.notes && summary.notes.length > 0 && (
        <View style={styles.notes}>
          <Text style={styles.notesTitle}>Important Notes</Text>
          {summary.notes.map((note, index) => (
            <Text key={index} style={styles.noteItem}>• {note}</Text>
          ))}
        </View>
      )}

      {/* Footer */}
      <View style={styles.footer}>
        <Text>Generated on {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}</Text>
        <Text style={styles.disclaimer}>
          This summary is for informational purposes only and does not constitute legal advice. 
          Landlords must comply with all applicable fair housing laws and regulations.
        </Text>
      </View>
    </Page>
  </Document>
)

export async function generateScreeningPDF(
  applicantName: string,
  summary: FullSummary,
  propertyAddress?: string,
  landlordName?: string
): Promise<any> {
  const doc = (
    <PDFDocument
      applicantName={applicantName}
      propertyAddress={propertyAddress}
      summary={summary}
      reportDate={new Date().toLocaleDateString()}
      landlordName={landlordName || 'Landlord'}
    />
  )

  const pdfBuffer = await pdf(doc).toBuffer()
  return pdfBuffer
}