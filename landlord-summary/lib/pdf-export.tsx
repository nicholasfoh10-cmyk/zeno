import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  pdf,
} from "@react-pdf/renderer";
import { SummaryResult } from "./scoring";
import { CONFIG } from "./config";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: "Helvetica",
  },
  header: {
    marginBottom: 20,
    borderBottom: "2pt solid #333",
    paddingBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 10,
    color: "#666",
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    marginBottom: 5,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 3,
    marginLeft: 10,
    fontSize: 9,
    fontWeight: "bold",
  },
  green: {
    backgroundColor: "#d1fae5",
    color: "#065f46",
  },
  yellow: {
    backgroundColor: "#fef3c7",
    color: "#92400e",
  },
  red: {
    backgroundColor: "#fee2e2",
    color: "#991b1b",
  },
  explanation: {
    fontSize: 10,
    lineHeight: 1.5,
    color: "#333",
  },
  overallSection: {
    marginBottom: 20,
    padding: 15,
    backgroundColor: "#f9fafb",
    borderRadius: 5,
  },
  overallText: {
    fontSize: 14,
    fontWeight: "bold",
  },
  notes: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#fffbeb",
    borderRadius: 5,
  },
  noteTitle: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 8,
  },
  noteItem: {
    fontSize: 9,
    marginBottom: 4,
    paddingLeft: 10,
  },
  footer: {
    marginTop: 30,
    paddingTop: 15,
    borderTop: "1pt solid #e5e7eb",
    fontSize: 8,
    color: "#6b7280",
  },
  timestamp: {
    marginTop: 5,
    fontSize: 8,
    color: "#9ca3af",
  },
});

interface PDFDocumentProps {
  applicantName: string;
  propertyAddress: string;
  reportDate: string;
  summary: SummaryResult;
  auditTimestamps: {
    consentAt?: string;
    reportAttachedAt?: string;
    summaryComputedAt?: string;
  };
}

const SummaryPDFDocument: React.FC<PDFDocumentProps> = ({
  applicantName,
  propertyAddress,
  reportDate,
  summary,
  auditTimestamps,
}) => {
  const getStatusStyle = (status: string) => {
    switch (status) {
      case "GREEN":
        return styles.green;
      case "YELLOW":
        return styles.yellow;
      case "RED":
        return styles.red;
      default:
        return styles.green;
    }
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>
            Tenant Background Summary for {applicantName}
          </Text>
          <Text style={styles.subtitle}>Property: {propertyAddress}</Text>
          <Text style={styles.subtitle}>Report Date: {reportDate}</Text>
        </View>

        {/* Overall Status */}
        <View style={styles.overallSection}>
          <Text style={styles.overallText}>
            Overall Assessment:{" "}
            <Text style={getStatusStyle(summary.overall)}>
              {summary.overall}
            </Text>
          </Text>
        </View>

        {/* Identity Section */}
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Text>Identity Verification</Text>
            <Text style={getStatusStyle(summary.sections.identity.status)}>
              {summary.sections.identity.status}
            </Text>
          </View>
          <Text style={styles.explanation}>
            {summary.sections.identity.explanation}
          </Text>
        </View>

        {/* Credit Section */}
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Text>Credit History</Text>
            <Text style={getStatusStyle(summary.sections.credit.status)}>
              {summary.sections.credit.status}
            </Text>
          </View>
          <Text style={styles.explanation}>
            {summary.sections.credit.explanation}
          </Text>
        </View>

        {/* Criminal Section */}
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Text>Criminal Records</Text>
            <Text style={getStatusStyle(summary.sections.criminal.status)}>
              {summary.sections.criminal.status}
            </Text>
          </View>
          <Text style={styles.explanation}>
            {summary.sections.criminal.explanation}
          </Text>
        </View>

        {/* Evictions Section */}
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Text>Eviction History</Text>
            <Text style={getStatusStyle(summary.sections.evictions.status)}>
              {summary.sections.evictions.status}
            </Text>
          </View>
          <Text style={styles.explanation}>
            {summary.sections.evictions.explanation}
          </Text>
        </View>

        {/* Employment Section */}
        <View style={styles.section}>
          <View style={styles.sectionTitle}>
            <Text>Employment Verification</Text>
            <Text style={getStatusStyle(summary.sections.employment.status)}>
              {summary.sections.employment.status}
            </Text>
          </View>
          <Text style={styles.explanation}>
            {summary.sections.employment.explanation}
          </Text>
        </View>

        {/* Important Notes */}
        <View style={styles.notes}>
          <Text style={styles.noteTitle}>Important Disclaimers</Text>
          {summary.notes.map((note, idx) => (
            <Text key={idx} style={styles.noteItem}>
              • {note}
            </Text>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>
            This summary is provided for informational purposes only and does
            not replace your legal obligations under fair housing laws.
          </Text>
          <Text style={styles.timestamp}>
            Generated: {new Date().toLocaleString()}
          </Text>
          {auditTimestamps.consentAt && (
            <Text style={styles.timestamp}>
              Consent granted: {auditTimestamps.consentAt}
            </Text>
          )}
        </View>
      </Page>
    </Document>
  );
};

export async function generateSummaryPDF(
  data: PDFDocumentProps
): Promise<Buffer> {
  const doc = <SummaryPDFDocument {...data} />;
  const asPdf = pdf(doc);
  const blob = await asPdf.toBlob();
  const buffer = Buffer.from(await blob.arrayBuffer());
  return buffer;
}
