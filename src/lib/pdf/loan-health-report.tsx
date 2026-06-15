import "server-only";

import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { SITE } from "@/config/site";
import type { EligibilityResultData } from "@/lib/results/get-eligibility-result";

const COLORS = {
  primary: "#1d4ed8",
  text: "#1f2937",
  muted: "#6b7280",
  border: "#e5e7eb",
  success: "#15803d",
  warning: "#b45309",
};

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: 36,
    paddingVertical: 32,
    fontSize: 10,
    color: COLORS.text,
    fontFamily: "Helvetica",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottom: `1px solid ${COLORS.border}`,
  },
  siteName: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: COLORS.primary,
  },
  reportTitle: {
    fontSize: 12,
    marginTop: 2,
    color: COLORS.muted,
  },
  metaRight: {
    textAlign: "right",
  },
  section: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    marginBottom: 6,
    color: COLORS.text,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scoreBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderRadius: 6,
    padding: 12,
    marginBottom: 10,
  },
  scoreValue: {
    fontSize: 28,
    fontFamily: "Helvetica-Bold",
    color: COLORS.primary,
  },
  scoreLabel: {
    fontSize: 9,
    color: COLORS.muted,
  },
  bandBadge: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    color: "#ffffff",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  gridItem: {
    width: "48%",
    border: `1px solid ${COLORS.border}`,
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  gridLabel: {
    fontSize: 8,
    color: COLORS.muted,
    marginBottom: 2,
  },
  gridValue: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
  },
  factorRow: {
    marginBottom: 6,
  },
  factorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  progressTrack: {
    height: 5,
    backgroundColor: "#e5e7eb",
    borderRadius: 3,
  },
  progressFill: {
    height: 5,
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  bulletRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  bulletMarker: {
    width: 12,
  },
  bulletText: {
    flex: 1,
  },
  table: {
    border: `1px solid ${COLORS.border}`,
    borderRadius: 4,
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#f3f4f6",
    borderBottom: `1px solid ${COLORS.border}`,
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: `1px solid ${COLORS.border}`,
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  tableCellHeader: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: COLORS.muted,
  },
  tableCell: {
    fontSize: 9,
  },
  colLender: { width: "28%" },
  colRate: { width: "18%" },
  colChance: { width: "18%" },
  colFee: { width: "14%" },
  colDays: { width: "22%" },
  footer: {
    marginTop: 16,
    paddingTop: 10,
    borderTop: `1px solid ${COLORS.border}`,
    fontSize: 7.5,
    color: COLORS.muted,
    lineHeight: 1.4,
  },
});

function formatCurrency(value: number): string {
  return `Rs. ${Math.round(value).toLocaleString("en-IN")}`;
}

function approvalBandColor(band: EligibilityResultData["approvalBand"]): string {
  if (band === "High") return COLORS.success;
  if (band === "Medium") return COLORS.warning;
  return "#b91c1c";
}

/**
 * A printable "Loan Health Report" summarising a borrower's eligibility
 * result, score breakdown, credit coach guidance and matched lender offers.
 * Rendered server-side to a PDF buffer via @react-pdf/renderer.
 */
export function LoanHealthReport({ result }: { result: EligibilityResultData }) {
  const generatedAt = new Date().toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <Document title={`${SITE.name} - Loan Health Report`} author={SITE.name}>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.siteName}>{SITE.name}</Text>
            <Text style={styles.reportTitle}>Loan Health Report</Text>
          </View>
          <View style={styles.metaRight}>
            <Text>{result.fullName}</Text>
            <Text style={{ color: COLORS.muted }}>Generated {generatedAt}</Text>
          </View>
        </View>

        <View style={styles.scoreBox}>
          <View>
            <Text style={styles.scoreValue}>{result.score}/100</Text>
            <Text style={styles.scoreLabel}>Eligibility score</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ ...styles.bandBadge, backgroundColor: approvalBandColor(result.approvalBand) }}>
              {result.approvalBand} approval chance
            </Text>
            <Text style={{ ...styles.scoreLabel, marginTop: 4 }}>
              Estimated {result.approvalPctLow}% - {result.approvalPctHigh}%
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Suggested loan</Text>
          <View style={styles.grid}>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Loan type</Text>
              <Text style={styles.gridValue}>{result.loanType}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Suggested amount</Text>
              <Text style={styles.gridValue}>{formatCurrency(result.suggestedAmount)}</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Estimated EMI</Text>
              <Text style={styles.gridValue}>{formatCurrency(result.suggestedEmi)} / month</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Tenure</Text>
              <Text style={styles.gridValue}>{result.suggestedTenureMonths} months</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Indicative interest rate</Text>
              <Text style={styles.gridValue}>{result.indicativeInterestRate}% p.a.</Text>
            </View>
            <View style={styles.gridItem}>
              <Text style={styles.gridLabel}>Debt-to-income ratio</Text>
              <Text style={styles.gridValue}>{Math.round(result.dti * 100)}%</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Score breakdown</Text>
          {result.subScores.map((factor) => (
            <View key={factor.key} style={styles.factorRow}>
              <View style={styles.factorHeader}>
                <Text>{factor.label}</Text>
                <Text style={{ color: COLORS.muted }}>
                  {Math.round(factor.score)}/100 - {Math.round(factor.weight * 100)}% weight
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={{ ...styles.progressFill, width: `${Math.min(100, Math.max(0, factor.score))}%` }} />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Credit health coach</Text>
          {result.helps.length > 0 ? (
            <View style={{ marginBottom: 6 }}>
              <Text style={{ ...styles.gridLabel, color: COLORS.success, marginBottom: 3 }}>
                What&apos;s helping you
              </Text>
              {result.helps.map((line) => (
                <View key={line} style={styles.bulletRow}>
                  <Text style={styles.bulletMarker}>+</Text>
                  <Text style={styles.bulletText}>{line}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {result.improve.length > 0 ? (
            <View>
              <Text style={{ ...styles.gridLabel, color: COLORS.warning, marginBottom: 3 }}>
                What you can improve
              </Text>
              {result.improve.map((line) => (
                <View key={line} style={styles.bulletRow}>
                  <Text style={styles.bulletMarker}>-</Text>
                  <Text style={styles.bulletText}>{line}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Lenders matched to your profile</Text>
          {result.lenderMatches.length > 0 ? (
            <View style={styles.table}>
              <View style={styles.tableHeaderRow}>
                <Text style={{ ...styles.tableCellHeader, ...styles.colLender }}>Lender</Text>
                <Text style={{ ...styles.tableCellHeader, ...styles.colRate }}>Rate (p.a.)</Text>
                <Text style={{ ...styles.tableCellHeader, ...styles.colChance }}>Approval chance</Text>
                <Text style={{ ...styles.tableCellHeader, ...styles.colFee }}>Fee</Text>
                <Text style={{ ...styles.tableCellHeader, ...styles.colDays }}>Approval time</Text>
              </View>
              {result.lenderMatches.map((match) => (
                <View key={match.productId} style={styles.tableRow}>
                  <Text style={{ ...styles.tableCell, ...styles.colLender }}>{match.lenderName}</Text>
                  <Text style={{ ...styles.tableCell, ...styles.colRate }}>
                    {match.interestRateLow}% - {match.interestRateHigh}%
                  </Text>
                  <Text style={{ ...styles.tableCell, ...styles.colChance }}>{match.approvalChance}</Text>
                  <Text style={{ ...styles.tableCell, ...styles.colFee }}>{match.processingFeePct}%</Text>
                  <Text style={{ ...styles.tableCell, ...styles.colDays }}>~{match.expectedDays} days</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={{ color: COLORS.muted }}>
              No matching lender offers were found for this request amount at the time of
              generation.
            </Text>
          )}
        </View>

        <View style={styles.footer}>
          <Text>
            {SITE.name} is a loan aggregator and Lending Service Provider, not a lender. We may
            earn a commission from partner lenders. We never charge borrowers a fee.
          </Text>
          <Text style={{ marginTop: 4 }}>
            This report is an indicative estimate based on the information you provided. It is
            not a loan approval or sanction. Final eligibility, interest rate and terms are
            decided by the lender after their own verification.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
