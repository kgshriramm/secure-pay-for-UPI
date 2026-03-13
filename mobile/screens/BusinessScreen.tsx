import React from "react";
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Clock,
  MessageSquare,
  Receipt,
  TrendingDown,
  TrendingUp,
  UploadCloud,
  XCircle,
} from "lucide-react-native";

import { colors } from "../theme/colors";

type InvoiceStatus = "Paid" | "Pending" | "Overdue";

type Invoice = {
  id: string;
  name: string;
  date: string;
  amount: string;
  status: InvoiceStatus;
};

const INVOICES: Invoice[] = [
  { id: "INV-001", name: "Logistics Co.", date: "Feb 25", amount: "INR 25,000", status: "Paid" },
  { id: "INV-002", name: "Supplier Ltd.", date: "Feb 24", amount: "INR 45,000", status: "Pending" },
  { id: "INV-003", name: "Office Supplies", date: "Feb 22", amount: "INR 8,500", status: "Paid" },
  { id: "INV-004", name: "Cloud Services", date: "Feb 20", amount: "INR 12,000", status: "Overdue" },
];

const STATUS_COLOR: Record<InvoiceStatus, string> = {
  Paid: colors.success,
  Pending: colors.warning,
  Overdue: colors.danger,
};

type Props = {
  onUploadInvoice?: () => void;
  onAskAgent?: () => void;
};

export function BusinessScreen({ onUploadInvoice, onAskAgent }: Props) {
  const insets = useSafeAreaInsets();

  const handleUploadInvoice = () => {
    if (onUploadInvoice) {
      onUploadInvoice();
      return;
    }
    Alert.alert("Upload Invoice", "Upload flow can be connected to your backend next.");
  };

  const handleAskAgent = () => {
    if (onAskAgent) {
      onAskAgent();
      return;
    }
    Alert.alert("Business Agent", "RAG business assistant screen can be connected next.");
  };

  return (
    <ScrollView style={[styles.container, { paddingTop: insets.top }]} contentContainerStyle={{ paddingBottom: 120 }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Business Dashboard</Text>
        <Text style={styles.headerSub}>Financial insights and fraud detection</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <View style={styles.statCardHeader}>
            <TrendingUp color={colors.success} size={20} />
            <View style={[styles.badge, { backgroundColor: `${colors.success}22` }]}>
              <Text style={[styles.badgeText, { color: colors.success }]}>+12%</Text>
            </View>
          </View>
          <Text style={styles.statLabel}>Monthly Revenue</Text>
          <Text style={styles.statAmount}>INR 2,45,000</Text>
        </View>

        <View style={styles.statCard}>
          <View style={styles.statCardHeader}>
            <TrendingDown color={colors.danger} size={20} />
            <View style={[styles.badge, { backgroundColor: `${colors.warning}22` }]}>
              <Text style={[styles.badgeText, { color: colors.warning }]}>+18%</Text>
            </View>
          </View>
          <Text style={styles.statLabel}>Expenses</Text>
          <Text style={styles.statAmount}>INR 1,85,000</Text>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnPrimary]} onPress={handleUploadInvoice}>
          <UploadCloud color={colors.background} size={18} style={styles.actionIcon} />
          <Text style={styles.actionBtnTextPrimary}>Upload Invoice</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnOutline]} onPress={handleAskAgent}>
          <MessageSquare color={colors.text} size={18} style={styles.actionIcon} />
          <Text style={styles.actionBtnTextOutline}>Ask Agent</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Risk Alerts</Text>
      </View>

      <View style={styles.alertsContainer}>
        <TouchableOpacity
          style={[styles.alertCard, { borderLeftColor: colors.warning, borderLeftWidth: 3 }]}
          onPress={() =>
            Alert.alert(
              "Unusual Vendor Payments",
              "Multiple payments to new vendors detected this week. Review each vendor before approving further transactions.",
            )
          }
        >
          <View style={[styles.alertIcon, { backgroundColor: `${colors.warning}22` }]}>
            <AlertTriangle color={colors.warning} size={20} />
          </View>
          <View style={styles.alertDetails}>
            <View style={styles.alertTitleRow}>
              <Text style={styles.alertTitle}>Unusual Vendor Payments</Text>
              <View style={[styles.badge, { backgroundColor: `${colors.warning}22` }]}>
                <Text style={[styles.badgeText, { color: colors.warning }]}>MEDIUM</Text>
              </View>
            </View>
            <Text style={styles.alertDesc}>Multiple payments to new vendors detected</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.alertCard, { borderLeftColor: colors.danger, borderLeftWidth: 3 }]}
          onPress={() =>
            Alert.alert(
              "High Vendor Concentration",
              "65% of your monthly payments are going to a single vendor. Diversify to at least 3 vendors to reduce fraud risk.",
            )
          }
        >
          <View style={[styles.alertIcon, { backgroundColor: `${colors.danger}22` }]}>
            <AlertCircle color={colors.danger} size={20} />
          </View>
          <View style={styles.alertDetails}>
            <View style={styles.alertTitleRow}>
              <Text style={styles.alertTitle}>High Vendor Concentration</Text>
              <View style={[styles.badge, { backgroundColor: `${colors.danger}22` }]}>
                <Text style={[styles.badgeText, { color: colors.danger }]}>HIGH</Text>
              </View>
            </View>
            <Text style={styles.alertDesc}>65% of payments to a single vendor</Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Invoices</Text>
      </View>

      <View style={styles.invoicesContainer}>
        {INVOICES.map((inv, i) => {
          const statusColor = STATUS_COLOR[inv.status] ?? colors.textSecondary;
          const StatusIcon = inv.status === "Paid" ? CheckCircle : inv.status === "Overdue" ? XCircle : Clock;

          return (
            <TouchableOpacity
              key={inv.id}
              style={[styles.invoiceItem, i === INVOICES.length - 1 ? { borderBottomWidth: 0 } : null]}
              onPress={() =>
                Alert.alert(
                  inv.name,
                  `Invoice: ${inv.id}\nDate: ${inv.date}\nAmount: ${inv.amount}\nStatus: ${inv.status}`,
                  inv.status === "Pending"
                    ? [
                        { text: "Approve and Pay", onPress: () => Alert.alert("Approved", `${inv.name} invoice approved.`) },
                        { text: "Close", style: "cancel" },
                      ]
                    : [{ text: "Close" }],
                )
              }
            >
              <View style={styles.invoiceIcon}>
                <Receipt color={colors.textSecondary} size={22} />
              </View>
              <View style={styles.invoiceDetails}>
                <Text style={styles.invoiceName}>{inv.name}</Text>
                <Text style={styles.invoiceDate}>{inv.date}</Text>
              </View>
              <View style={styles.invoiceRight}>
                <Text style={styles.invoiceAmount}>{inv.amount}</Text>
                <View style={styles.invoiceStatusRow}>
                  <StatusIcon color={statusColor} size={11} />
                  <Text style={[styles.invoiceStatus, { color: statusColor }]}>{inv.status}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: colors.surfaceLight,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 20,
  },
  headerTitle: { fontSize: 26, fontWeight: "800", color: colors.text, marginBottom: 6 },
  headerSub: { fontSize: 13, color: colors.primary, fontWeight: "500" },

  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    justifyContent: "space-between",
    marginBottom: 20,
    marginTop: -30,
  },
  statCard: {
    width: "48%",
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statCardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  badgeText: { fontSize: 11, fontWeight: "700" },
  statLabel: { fontSize: 12, color: colors.textSecondary, marginBottom: 4 },
  statAmount: { fontSize: 20, fontWeight: "700", color: colors.text },

  actionRow: {
    flexDirection: "row",
    paddingHorizontal: 20,
    justifyContent: "space-between",
    marginBottom: 30,
  },
  actionBtn: {
    flexDirection: "row",
    width: "48%",
    height: 50,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  actionBtnPrimary: { backgroundColor: colors.primary },
  actionBtnOutline: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border },
  actionBtnTextPrimary: { color: colors.background, fontWeight: "700", fontSize: 14 },
  actionBtnTextOutline: { color: colors.text, fontWeight: "600", fontSize: 14 },
  actionIcon: { marginRight: 8 },

  sectionHeader: { paddingHorizontal: 20, marginBottom: 14 },
  sectionTitle: { fontSize: 18, fontWeight: "700", color: colors.text },

  alertsContainer: { paddingHorizontal: 20, marginBottom: 30 },
  alertCard: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  alertIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  alertDetails: { flex: 1 },
  alertTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  alertTitle: { fontSize: 14, fontWeight: "600", color: colors.text, flex: 1, marginRight: 8 },
  alertDesc: { fontSize: 12, color: colors.textSecondary, lineHeight: 17 },

  invoicesContainer: {
    marginHorizontal: 20,
    backgroundColor: colors.surfaceLight,
    borderRadius: 20,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: colors.borderMuted,
  },
  invoiceItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderMuted,
  },
  invoiceIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },
  invoiceDetails: { flex: 1 },
  invoiceName: { fontSize: 14, fontWeight: "600", color: colors.text, marginBottom: 3 },
  invoiceDate: { fontSize: 12, color: colors.textSecondary },
  invoiceRight: { alignItems: "flex-end" },
  invoiceAmount: { fontSize: 15, fontWeight: "700", color: colors.text },
  invoiceStatusRow: { flexDirection: "row", alignItems: "center", marginTop: 4 },
  invoiceStatus: { fontSize: 11, fontWeight: "700", marginLeft: 4 },
});
