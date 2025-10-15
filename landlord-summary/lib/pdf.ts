import { pdf, Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import { SummaryJson } from "./config";

const styles = StyleSheet.create({
  page: { padding: 24, fontSize: 11 },
  h1: { fontSize: 18, marginBottom: 8 },
  grid: { display: "flex", flexDirection: "row", flexWrap: "wrap" },
  card: { width: "48%", border: 1, borderColor: "#ddd", padding: 8, margin: "1%" },
  badge: { fontSize: 10, marginBottom: 4 },
  appendix: { marginTop: 16 },
});

export async function renderSummaryPdf(params: {
  applicantName: string;
  property?: string;
  date: string;
  summary: SummaryJson;
}) {
  const { applicantName, property, date, summary } = params;
  const doc = (
    <Document>
      <Page size="A4" style={styles.page}>
        <Text style={styles.h1}>Tenant Summary for {applicantName}</Text>
        <Text>Property: {property || "N/A"}</Text>
        <Text>Date: {date}</Text>
        <View style={styles.grid}>
          {Object.entries(summary.sections).map(([key, sec]) => (
            <View key={key} style={styles.card}>
              <Text>{key.toUpperCase()}</Text>
              <Text style={styles.badge}>Status: {sec.status}</Text>
              <Text>{sec.explanation}</Text>
            </View>
          ))}
        </View>
        <View style={styles.appendix}>
          <Text>Appendix</Text>
          <Text>Glossary and Disclaimers</Text>
          {summary.notes.map((n, i) => (
            <Text key={i}>- {n}</Text>
          ))}
        </View>
      </Page>
    </Document>
  );
  const blob = await pdf(doc).toBuffer();
  return blob;
}
