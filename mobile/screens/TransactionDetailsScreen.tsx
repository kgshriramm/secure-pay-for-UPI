import { ArrowDown, ArrowLeft, ArrowUp, Download, Flag } from "lucide-react-native";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../theme/colors";

export type TransactionItem = {
  id: string;
  name: string;
  type: "Sent" | "Received";
  amount: number;
  status: "Success" | "Pending";
  dateString: string;
  time: string;
  category?: string;
};

type Props = {
  transaction: TransactionItem;
  onBack: () => void;
};

export function TransactionDetailsScreen({ transaction, onBack }: Props) {
  const isReceived = transaction.type === "Received";

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Receipt</Text>
        <View style={styles.placeholderSpace} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.amountContainer}>
          <View style={styles.iconCircle}>
            {isReceived ? <ArrowDown size={28} color={colors.bgDark} /> : <ArrowUp size={28} color={colors.bgDark} />}
          </View>
          <Text style={styles.merchantName}>{transaction.name}</Text>
          <Text style={[styles.amountText, { color: isReceived ? colors.success : colors.danger }]}>
            {isReceived ? "+" : "-"}INR {transaction.amount}
          </Text>
          <View
            style={[
              styles.statusBadge,
              transaction.status === "Success" ? styles.statusSuccess : styles.statusPending,
            ]}
          >
            <Text style={styles.statusText}>{transaction.status}</Text>
          </View>
        </View>

        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Transaction Details</Text>

          <Row label="Transaction ID" value={transaction.id} />
          <Divider />
          <Row label="Date" value={transaction.dateString} />
          <Divider />
          <Row label="Time" value={transaction.time} />
          <Divider />
          <Row label="Payment Method" value="UPI" />
        </View>

        <View style={styles.actionsContainer}>
          <TouchableOpacity style={styles.primaryButton}>
            <Download size={20} color={colors.bgDark} style={styles.btnIcon} />
            <Text style={styles.primaryButtonText}>Download Receipt</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton}>
            <Flag size={20} color={colors.text} style={styles.btnIcon} />
            <Text style={styles.secondaryButtonText}>Report an Issue</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDark },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderMuted,
    backgroundColor: colors.bg,
  },
  backButton: { padding: 8 },
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  placeholderSpace: { width: 40 },
  content: { padding: 20 },
  amountContainer: { alignItems: "center", marginBottom: 28, marginTop: 12 },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  merchantName: { color: colors.textSecondary, fontSize: 16, marginBottom: 8 },
  amountText: { fontSize: 42, fontWeight: "700", marginBottom: 12 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  statusSuccess: { backgroundColor: "rgba(124,242,154,0.18)" },
  statusPending: { backgroundColor: "rgba(243,190,87,0.18)" },
  statusText: { color: colors.text, fontSize: 13, fontWeight: "600" },
  detailsCard: {
    backgroundColor: colors.bgLight,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    marginBottom: 20,
  },
  sectionTitle: { color: colors.text, fontSize: 17, fontWeight: "700", marginBottom: 14 },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  detailLabel: { color: colors.textSecondary, fontSize: 14 },
  detailValue: { color: colors.text, fontSize: 14, fontWeight: "500" },
  divider: { height: 1, backgroundColor: colors.borderMuted, marginVertical: 10 },
  actionsContainer: { gap: 12, paddingBottom: 16 },
  primaryButton: {
    backgroundColor: colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
  },
  primaryButtonText: { color: colors.bgDark, fontSize: 16, fontWeight: "700" },
  secondaryButton: {
    backgroundColor: colors.bgLight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderMuted,
  },
  secondaryButtonText: { color: colors.text, fontSize: 16, fontWeight: "600" },
  btnIcon: { marginRight: 8 },
});



