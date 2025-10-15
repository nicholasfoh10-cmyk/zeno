import { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer'
import { type SummaryJson } from './config'

// Register fonts (you might want to add actual font files)
Font.register({
  family: 'Inter',
  src: 'https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2'
})

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 30,
    fontFamily: 'Inter'
  },
  header: {
    marginBottom: 30,
    borderBottom: '2 solid #e5e7eb',
    paddingBottom: 20
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 10
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280'
  },
  section: {
    marginBottom: 20,
    padding: 15,
    border: '1 solid #e5e7eb',
    borderRadius: 8
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginLeft: 10
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffffff'
  },
  statusGreen: {
    backgroundColor: '#10b981'
  },
  statusYellow: {
    backgroundColor: '#f59e0b'
  },
  statusRed: {
    backgroundColor: '#ef4444'
  },
  explanation: {
    fontSize: 12,
    color: '#374151',
    lineHeight: 1.5
  },
  overallStatus: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    padding: 15,
    borderRadius: 8,
    textAlign: 'center'
  },
  notes: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f9fafb',
    borderRadius: 8
  },
  notesTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#111827'
  },
  noteItem: {
    fontSize: 11,
    color: '#6b7280',
    marginBottom: 5
  }
})

function getStatusStyle(status: string) {
  switch (status) {
    case 'GREEN':
      return [styles.statusBadge, styles.statusGreen]
    case 'YELLOW':
      return [styles.statusBadge, styles.statusYellow]
    case 'RED':
      return [styles.statusBadge, styles.statusRed]
    default:
      return [styles.statusBadge, styles.statusGreen]
  }
}

function getOverallStatusStyle(status: string) {
  switch (status) {
    case 'GREEN':
      return [styles.overallStatus, { backgroundColor: '#d1fae5', color: '#065f46' }]
    case 'YELLOW':
      return [styles.overallStatus, { backgroundColor: '#fef3c7', color: '#92400e' }]
    case 'RED':
      return [styles.overallStatus, { backgroundColor: '#fee2e2', color: '#991b1b' }]
    default:
      return [styles.overallStatus, { backgroundColor: '#d1fae5', color: '#065f46' }]
  }
}

export function createSummaryPdf(
  applicantName: string,
  propertyAddress: string,
  rentAmount: number,
  summary: SummaryJson,
  reportDate: string
) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>Tenant Summary for {applicantName}</Text>
          <Text style={styles.subtitle}>
            Property: {propertyAddress} | Rent: ${rentAmount.toLocaleString()}/month | Report Date: {reportDate}
          </Text>
        </View>

        <View style={getOverallStatusStyle(summary.overall)}>
          <Text>Overall Status: {summary.overall}</Text>
        </View>

        {Object.entries(summary.sections).map(([key, section]) => (
          <View key={key} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={getStatusStyle(section.status)}>{section.status}</Text>
              <Text style={styles.sectionTitle}>
                {key.charAt(0).toUpperCase() + key.slice(1)}
              </Text>
            </View>
            <Text style={styles.explanation}>{section.explanation}</Text>
          </View>
        ))}

        <View style={styles.notes}>
          <Text style={styles.notesTitle}>Important Notes:</Text>
          {summary.notes.map((note, index) => (
            <Text key={index} style={styles.noteItem}>
              • {note}
            </Text>
          ))}
        </View>
      </Page>
    </Document>
  )
}
