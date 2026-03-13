import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  PhoneCall,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react-native";

import { colors } from "../theme/colors";

type FilterKey = "All" | "High Risk" | "Safe";

type Txn = {
  id: string;
  type: "sent" | "received";
  title: string;
  category: string;
  date: string;
  time: string;
  amount: number;
  risk_score: number;
  status: "Safe" | "Medium Risk" | "High Risk" | "Fraud Likely";
  reasons: string[];
};

const TRANSACTIONS: Txn[] = [
  {
    id: "TXN001",
    type: "sent",
    title: "To unknown_vendor@upi",
    category: "Business",
    date: "13 Mar 2026",
    time: "02:14 AM",
    amount: -5000,
    risk_score: 82,
    status: "High Risk",
    reasons: ["Active call during payment", "Payment at unusual hour"],
  },
  {
    id: "TXN002",
    type: "received",
    title: "From NEON Corp.",
    category: "Salary",
    date: "10 Mar 2026",
    time: "09:00 AM",
    amount: 85000,
    risk_score: 4,
    status: "Safe",
    reasons: ["Verified sender", "Regular payment pattern"],
  },
  {
    id: "TXN003",
    type: "sent",
    title: "To newvendor@okaxis",
    category: "Work",
    date: "9 Mar 2026",
    time: "11:30 AM",
    amount: -15000,
    risk_score: 57,
    status: "Medium Risk",
    reasons: ["New merchant - no prior history", "High transfer amount"],
  },
  {
    id: "TXN004",
    type: "sent",
    title: "To Starbucks",
    category: "Food",
    date: "8 Mar 2026",
    time: "03:45 PM",
    amount: -342,
    risk_score: 5,
    status: "Safe",
    reasons: ["Verified merchant", "Normal transaction amount"],
  },
  {
    id: "TXN005",
    type: "sent",
    title: "To quickloan@upi",
    category: "Urgent",
    date: "7 Mar 2026",
    time: "11:58 PM",
    amount: -20000,
    risk_score: 91,
    status: "Fraud Likely",
    reasons: ["Suspicious note: urgent refund", "Unknown payee", "Late night transfer"],
  },
  {
    id: "TXN006",
    type: "received",
    title: "From Priya Sharma",
    category: "Personal",
    date: "6 Mar 2026",
    time: "01:22 PM",
    amount: 500,
    risk_score: 12,
    status: "Safe",
    reasons: ["Known contact", "Small amount"],
  },
  {
    id: "TXN007",
    type: "sent",
    title: "To Amazon Pay",
    category: "Shopping",
    date: "5 Mar 2026",
    time: "07:10 PM",
    amount: -3499,
    risk_score: 8,
    status: "Safe",
    reasons: ["Verified merchant", "Consistent with spending pattern"],
  },
  {
    id: "TXN008",
    type: "sent",
    title: "To support@refund.in",
    category: "Refund",
    date: "4 Mar 2026",
    time: "10:33 PM",
    amount: -8000,
    risk_score: 76,
    status: "High Risk",
    reasons: ["Suspicious note: KYC verification", "Unknown domain link"],
  },
];

const FILTERS: FilterKey[] = ["All", "High Risk", "Safe"];

const getRiskColor = (score: number) => {
  if (score < 30) return colors.success;
  if (score < 60) return colors.warning;
  if (score < 80) return colors.danger;
  return "#ff2d55";
};

const getRiskLabel = (score: number) => {
  if (score < 30) return "Safe";
  if (score < 60) return "Medium";
  if (score < 80) return "High";
  return "Fraud";
};

type Props = {
  callActive: boolean;
  onTriggerIncomingCall: () => void;
  onEndCall: () => void;
};

export function SecureScreen({ callActive, onTriggerIncomingCall, onEndCall }: Props) {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("All");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      TRANSACTIONS.filter((t) => {
        if (activeFilter === "All") return true;
        if (activeFilter === "Safe") return t.risk_score < 30;
        return t.risk_score >= 60;
      }),
    [activeFilter],
  );

  const avgRisk = Math.round(TRANSACTIONS.reduce((a, t) => a + t.risk_score, 0) / TRANSACTIONS.length);
  const securityScore = 100 - avgRisk;
  const highRiskCount = TRANSACTIONS.filter((t) => t.risk_score >= 60).length;
  const safeCount = TRANSACTIONS.filter((t) => t.risk_score < 30).length;

  return (
    <View style={styles.root}>
      <ScrollView style={[styles.container, { paddingTop: insets.top }]} contentContainerStyle={{ paddingBottom: 130 }}>
        <View style={styles.header}>
          <View style={styles.headerTitleRow}>
            <Shield color={colors.primary} size={24} />
            <Text style={styles.headerTitle}>Secure</Text>
          </View>
          <Text style={styles.headerSub}>Real-time fraud protection</Text>
        </View>

        <View style={styles.scoreOuter}>
          <View style={styles.scoreCard}>
            <View style={styles.scoreTop}>
              <View>
                <Text style={styles.scoreLabel}>Your Security Score</Text>
                <Text style={styles.scoreValue}>
                  {securityScore}
                  <Text style={styles.scoreMax}>/100</Text>
                </Text>
              </View>
              <View style={styles.scoreIconCircle}>
                <ShieldAlert color={colors.background} size={24} />
              </View>
            </View>

            <View style={styles.progressBg}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${securityScore}%` as never,
                    backgroundColor:
                      securityScore >= 70 ? colors.success : securityScore >= 40 ? colors.warning : colors.danger,
                  },
                ]}
              />
            </View>

            <View style={styles.scoreStats}>
              <View style={styles.scoreStat}>
                <Text style={[styles.scoreStatNum, { color: colors.danger }]}>{highRiskCount}</Text>
                <Text style={styles.scoreStatLabel}>High Risk</Text>
              </View>
              <View style={styles.scoreStat}>
                <Text style={[styles.scoreStatNum, { color: colors.success }]}>{safeCount}</Text>
                <Text style={styles.scoreStatLabel}>Safe</Text>
              </View>
              <View style={styles.scoreStat}>
                <Text style={[styles.scoreStatNum, { color: colors.primary }]}>{TRANSACTIONS.length}</Text>
                <Text style={styles.scoreStatLabel}>Analyzed</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Transaction Risk History</Text>
        </View>

        <View style={styles.filterRow}>
          {FILTERS.map((f) => (
            <TouchableOpacity key={f} onPress={() => setActiveFilter(f)}>
              {activeFilter === f ? (
                <View style={styles.activeFilter}>
                  <Text style={styles.activeFilterText}>{f}</Text>
                </View>
              ) : (
                <Text style={styles.inactiveFilter}>{f}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.txList}>
          {filtered.map((txn) => {
            const isOut = txn.type === "sent";
            const riskColor = getRiskColor(txn.risk_score);
            const isExpanded = expanded === txn.id;
            return (
              <TouchableOpacity
                key={txn.id}
                style={styles.txCard}
                onPress={() => setExpanded(isExpanded ? null : txn.id)}
                activeOpacity={0.8}
              >
                <View style={styles.txRow}>
                  <View style={[styles.txIcon, { backgroundColor: isOut ? "#1E1E2A" : "#1A2E1E" }]}>
                    {isOut ? <ArrowUpRight color="#7b61ff" size={20} /> : <ArrowDownLeft color={colors.success} size={20} />}
                  </View>

                  <View style={styles.txDetails}>
                    <Text style={styles.txTitle} numberOfLines={1}>
                      {txn.title} - <Text style={styles.txCategory}>{txn.category}</Text>
                    </Text>
                    <View style={styles.txMeta}>
                      <Clock color={colors.textSecondary} size={11} />
                      <Text style={styles.txDate}>{txn.date}, {txn.time}</Text>
                    </View>
                  </View>

                  <View style={styles.txRight}>
                    <Text style={[styles.txAmount, { color: isOut ? colors.text : colors.success }]}>
                      {isOut ? "-" : "+"}INR {Math.abs(txn.amount).toLocaleString("en-IN")}
                    </Text>
                    <View style={[styles.riskBadge, { backgroundColor: `${riskColor}22` }]}>
                      <Text style={[styles.riskBadgeText, { color: riskColor }]}>
                        {txn.risk_score} - {getRiskLabel(txn.risk_score)}
                      </Text>
                    </View>
                  </View>
                </View>

                {isExpanded && (
                  <View style={styles.expandedBox}>
                    <View style={styles.expandedScoreRow}>
                      <View style={styles.expandedScoreMeta}>
                        {txn.risk_score >= 80 ? (
                          <ShieldAlert color={riskColor} size={16} />
                        ) : txn.risk_score >= 30 ? (
                          <AlertTriangle color={riskColor} size={16} />
                        ) : (
                          <ShieldCheck color={riskColor} size={16} />
                        )}
                        <Text style={[styles.expandedStatus, { color: riskColor }]}>{txn.status}</Text>
                      </View>
                      <Text style={[styles.expandedScore, { color: riskColor }]}>Risk: {txn.risk_score}/100</Text>
                    </View>

                    <View style={styles.miniProgressBg}>
                      <View style={[styles.miniProgressFill, { width: `${txn.risk_score}%` as never, backgroundColor: riskColor }]} />
                    </View>

                    <Text style={styles.expandedLabel}>AI Analysis</Text>
                    {txn.reasons.map((r) => (
                      <View key={r} style={styles.reasonRow}>
                        <CheckCircle2 color={colors.textSecondary} size={13} />
                        <Text style={styles.reasonText}>{r}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <TouchableOpacity style={[styles.callCta, callActive ? styles.callCtaDanger : null]} onPress={callActive ? onEndCall : onTriggerIncomingCall}>
          <PhoneCall color={callActive ? "#fff" : colors.background} size={18} />
          <Text style={[styles.callCtaText, callActive ? { color: "#fff" } : null]}>
            {callActive ? "End Active Scam Call" : "Trigger Scam Call"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 24,
    backgroundColor: colors.surfaceLight,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 20,
  },
  headerTitleRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 6 },
  headerTitle: { fontSize: 26, fontWeight: "800", color: colors.text },
  headerSub: { fontSize: 13, color: colors.primary, fontWeight: "500" },

  scoreOuter: { paddingHorizontal: 20, marginTop: -30, marginBottom: 30 },
  scoreCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scoreTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  scoreLabel: { color: colors.textSecondary, fontSize: 13, marginBottom: 4 },
  scoreValue: { color: colors.primary, fontSize: 38, fontWeight: "800" },
  scoreMax: { fontSize: 18, color: colors.textSecondary },
  scoreIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  progressBg: { height: 8, backgroundColor: colors.surfaceLight, borderRadius: 4, overflow: "hidden", marginBottom: 16 },
  progressFill: { height: "100%", borderRadius: 4 },
  scoreStats: { flexDirection: "row", justifyContent: "space-between" },
  scoreStat: { alignItems: "center" },
  scoreStatNum: { fontSize: 22, fontWeight: "800" },
  scoreStatLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },

  sectionHeader: { paddingHorizontal: 20, marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: colors.text },

  filterRow: { flexDirection: "row", paddingHorizontal: 20, marginBottom: 16, gap: 16 },
  activeFilter: { backgroundColor: colors.primary, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16 },
  activeFilterText: { color: colors.background, fontWeight: "700", fontSize: 12 },
  inactiveFilter: { color: colors.textSecondary, fontSize: 12, alignSelf: "center" },

  txList: { paddingHorizontal: 20 },
  txCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    overflow: "hidden",
  },
  txRow: { flexDirection: "row", alignItems: "center", padding: 14 },
  txIcon: { width: 46, height: 46, borderRadius: 14, justifyContent: "center", alignItems: "center", marginRight: 14 },
  txDetails: { flex: 1 },
  txTitle: { color: colors.text, fontSize: 14, fontWeight: "600", marginBottom: 4 },
  txCategory: { color: colors.textSecondary, fontWeight: "400" },
  txMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  txDate: { color: colors.textSecondary, fontSize: 11 },
  txRight: { alignItems: "flex-end", gap: 5 },
  txAmount: { fontSize: 14, fontWeight: "700" },
  riskBadge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 10 },
  riskBadgeText: { fontSize: 10, fontWeight: "800" },

  expandedBox: {
    borderTopWidth: 1,
    borderTopColor: colors.borderMuted,
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: colors.surfaceLight,
  },
  expandedScoreRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  expandedScoreMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  expandedStatus: { fontSize: 13, fontWeight: "700" },
  expandedScore: { fontSize: 13, fontWeight: "700" },
  miniProgressBg: { height: 5, backgroundColor: colors.border, borderRadius: 3, overflow: "hidden", marginBottom: 12 },
  miniProgressFill: { height: "100%", borderRadius: 3 },
  expandedLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: "600", marginBottom: 8 },
  reasonRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 5 },
  reasonText: { color: colors.text, fontSize: 13, flex: 1 },

  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 8,
    backgroundColor: "rgba(11,11,16,0.92)",
    borderTopWidth: 1,
    borderTopColor: colors.borderMuted,
  },
  callCta: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  callCtaDanger: { backgroundColor: colors.danger },
  callCtaText: { color: colors.background, fontWeight: "800", fontSize: 14 },
});
