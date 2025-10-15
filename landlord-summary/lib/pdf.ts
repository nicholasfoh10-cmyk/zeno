import { renderToBuffer } from "@react-pdf/renderer";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 24, fontSize: 12 },
  header: { fontSize: 18, marginBottom: 12 },
  section: { marginBottom: 8 },
  row: { display: "flex", flexDirection: "row", gap: 8 },
  status: { fontWeight: 700 },
});

export async function buildSummaryPdf(params: {
  applicantName: string;
  propertyLabel?: string;
  date: string;
  overall: string;
  sections: Record<string, { status: string; explanation: string }>;
}) {
  const Doc = (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.header}>Tenant Summary for {params.applicantName}</Text>
          <Text>Property: {params.propertyLabel || "N/A"}</Text>
          <Text>Date: {params.date}</Text>
          <Text>Overall: {params.overall}</Text>
        </View>
        {Object.entries(params.sections).map(([name, s]) => (
          <View key={name} style={styles.section}>
            <Text>
              <Text style={styles.status}>{name.toUpperCase()} [{s.status}] </Text>
              {s.explanation}
            </Text>
          </View>
        ))}
        <View style={{ marginTop: 16 }}>
          <Text>Appendix</Text>
          <Text>- Glossary and disclaimers</Text>
        </View>
      </Page>
    </Document>
  );
  return await renderToBuffer(Doc);
}
