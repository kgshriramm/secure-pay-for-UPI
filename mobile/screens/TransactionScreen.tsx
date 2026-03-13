import { ArrowDown, ArrowUp, Search, User } from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { TransactionDetailsScreen, TransactionItem } from "./TransactionDetailsScreen";
import { TransactionFlowScreen } from "./TransactionFlowScreen";
import { colors } from "../theme/colors";

type Props = {
  autoOpenScannerSignal?: number;
  forcedCallActive?: boolean;
  onTriggerIncomingCall?: () => void;
  onEndCall?: () => void;
};

const MOCK_TRANSACTIONS: TransactionItem[] = [
  { id: "tx-1", name: "Jin", type: "Sent", amount: 19, status: "Success", dateString: "12 Jun 2022", time: "09:16", category: "Work" },
  { id: "tx-2", name: "Google", type: "Received", amount: 859, status: "Success", dateString: "10 Jun 2022", time: "14:30", category: "Salary" },
  { id: "tx-3", name: "David", type: "Sent", amount: 479, status: "Success", dateString: "7 Jun 2022", time: "18:40", category: "Work" },
  { id: "tx-4", name: "Google", type: "Received", amount: 859, status: "Pending", dateString: "10 Jun 2022", time: "11:05", category: "Bonus" },
];

export function TransactionScreen({
  autoOpenScannerSignal = 0,
  forcedCallActive = false,
  onTriggerIncomingCall,
  onEndCall,
}: Props) {
  const [tab, setTab] = useState<"history" | "new">("history");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"All" | "Sent" | "Received">("All");
  const [selectedTx, setSelectedTx] = useState<TransactionItem | null>(null);

  useEffect(() => {
    if (autoOpenScannerSignal > 0) {
      setTab("new");
    }
  }, [autoOpenScannerSignal]);

  const filtered = useMemo(() => {
    return MOCK_TRANSACTIONS.filter((tx) => {
      const typeOk = selectedFilter === "All" || tx.type === selectedFilter;
      const q = searchQuery.trim().toLowerCase();
      const textOk = !q || tx.name.toLowerCase().includes(q) || tx.id.toLowerCase().includes(q);
      return typeOk && textOk;
    });
  }, [searchQuery, selectedFilter]);

  if (selectedTx) {
    return <TransactionDetailsScreen transaction={selectedTx} onBack={() => setSelectedTx(null)} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Transactions</Text>
          <View style={styles.profileBadge}>
            <User size={16} color={colors.bgDark} />
          </View>
        </View>
        <View style={styles.switchRow}>
          <SwitchPill label="History" active={tab === "history"} onPress={() => setTab("history")} />
          <SwitchPill label="New Payment" active={tab === "new"} onPress={() => setTab("new")} />
        </View>
        <View style={styles.callRow}>
          <Text style={styles.callText}>{forcedCallActive ? "On call detected" : "No active call"}</Text>
          {forcedCallActive ? (
            <Pressable style={styles.callBtn} onPress={onEndCall}>
              <Text style={styles.callBtnText}>End</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.callBtn} onPress={onTriggerIncomingCall}>
              <Text style={styles.callBtnText}>Trigger Call</Text>
            </Pressable>
          )}
        </View>
      </View>

      {tab === "new" ? (
        <TransactionFlowScreen autoOpenScannerSignal={autoOpenScannerSignal} forcedCallActive={forcedCallActive} />
      ) : (
        <>
          <View style={styles.searchWrap}>
            <Search size={16} color={colors.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by name or transaction id"
              placeholderTextColor={colors.textSecondary}
              style={styles.searchInput}
            />
          </View>

          <View style={styles.filterRow}>
            <FilterPill label="All" active={selectedFilter === "All"} onPress={() => setSelectedFilter("All")} />
            <FilterPill label="Sent" active={selectedFilter === "Sent"} onPress={() => setSelectedFilter("Sent")} />
            <FilterPill
              label="Received"
              active={selectedFilter === "Received"}
              onPress={() => setSelectedFilter("Received")}
            />
          </View>

          <ScrollView contentContainerStyle={styles.listContent}>
            {filtered.map((tx) => {
              const incoming = tx.type === "Received";
              return (
                <Pressable key={tx.id} style={styles.row} onPress={() => setSelectedTx(tx)}>
                  <View style={[styles.iconWrap, { backgroundColor: incoming ? "#25331d" : "#1E1E2A" }]}>
                    {incoming ? (
                      <ArrowDown size={20} color={colors.primary} />
                    ) : (
                      <ArrowUp size={20} color="#7b61ff" />
                    )}
                  </View>
                  <View style={styles.rowMain}>
                    <Text style={styles.rowTitle}>
                      {incoming ? "From " : "To "}
                      {tx.name}
                      {!!tx.category && <Text style={styles.rowSub}> - {tx.category}</Text>}
                    </Text>
                    <Text style={styles.rowDate}>{tx.dateString}</Text>
                  </View>
                  <Text style={styles.amount}>{incoming ? "+" : "-"}INR {tx.amount}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

function FilterPill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.filterPill, active && styles.filterPillActive]}>
      <Text style={[styles.filterText, active && styles.filterTextActive]}>{label}</Text>
    </Pressable>
  );
}

function SwitchPill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.switchPill, active && styles.switchPillActive]}>
      <Text style={[styles.switchText, active && styles.switchTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bgDark },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 10, backgroundColor: colors.bg },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  headerTitle: { color: colors.text, fontSize: 26, fontWeight: "700" },
  profileBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  switchRow: { flexDirection: "row", gap: 10 },
  callRow: { marginTop: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  callText: { color: colors.textSecondary, fontSize: 12, fontWeight: "700" },
  callBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  callBtnText: { color: colors.text, fontWeight: "700", fontSize: 12 },
  switchPill: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.borderMuted,
  },
  switchPillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  switchText: { color: colors.textSecondary, fontSize: 13, fontWeight: "600" },
  switchTextActive: { color: colors.bgDark },
  searchWrap: {
    marginHorizontal: 20,
    marginTop: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: { flex: 1, color: colors.text, height: 44 },
  filterRow: { flexDirection: "row", gap: 8, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8 },
  filterPill: {
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderMuted,
  },
  filterPillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSecondary, fontSize: 12, fontWeight: "600" },
  filterTextActive: { color: colors.bgDark },
  listContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 140 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: colors.bgLight,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 14,
    padding: 10,
  },
  iconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: "center", alignItems: "center", marginRight: 12 },
  rowMain: { flex: 1 },
  rowTitle: { color: colors.text, fontSize: 17, fontWeight: "600", marginBottom: 2 },
  rowSub: { color: colors.textSecondary, fontWeight: "400" },
  rowDate: { color: colors.textSecondary, fontSize: 13 },
  amount: { color: colors.text, fontSize: 22, fontWeight: "700" },
});

