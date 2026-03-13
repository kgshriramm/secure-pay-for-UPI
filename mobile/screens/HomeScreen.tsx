import React, { useMemo, useState } from "react";
import { Dimensions, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  ArrowUpRight,
  Bell,
  LayoutGrid,
  User,
} from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "../theme/colors";

type HomeScreenProps = {
  navigation?: {
    navigate: (screen: string) => void;
  };
  onTransferPress?: () => void;
  onAddMoneyPress?: () => void;
  onBalancePress?: () => void;
  onMorePress?: () => void;
  onBellPress?: () => void;
  onBankCardPress?: () => void;
  userName?: string;
};

const FILTERS = ["This Day", "This Week", "This Month", "6 Month"] as const;
type FilterLabel = (typeof FILTERS)[number];

type PosterCard = {
  id: string;
  bank: string;
  account: string;
  label: string;
  action: string;
  note: string;
};

type Tx = {
  id: string;
  direction: "in" | "out";
  party: string;
  category: string;
  amount: number;
  date: Date;
};

const POSTERS: PosterCard[] = [
  {
    id: "canara",
    bank: "Canara Bank",
    account: "XX5954  Bank account",
    label: "DEFAULT",
    action: "Check Balance",
    note: "Real-time fraud checks active",
  },
  {
    id: "neon",
    bank: "NEON Pay",
    account: "XX1021  Wallet",
    label: "PRIMARY",
    action: "View Limits",
    note: "Scam Shield is protecting every transfer",
  },
  {
    id: "axis",
    bank: "Axis Bank",
    account: "XX8042  UPI account",
    label: "BACKUP",
    action: "Set Default",
    note: "Behavior monitoring synced with your profile",
  },
];

const now = new Date();
const txDate = (daysAgo: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() - daysAgo);
  return d;
};

const TRANSACTIONS: Tx[] = [
  { id: "t1", direction: "out", party: "Shriram", category: "Work", amount: 19, date: txDate(0) },
  { id: "t2", direction: "in", party: "NEON", category: "Salary", amount: 859, date: txDate(2) },
  { id: "t3", direction: "out", party: "Hemanth Kumar", category: "Work", amount: 479, date: txDate(9) },
  { id: "t4", direction: "in", party: "NEON", category: "Bonus", amount: 859, date: txDate(35) },
];

const CARD_WIDTH = Dimensions.get("window").width - 40;

export const HomeScreen = ({
  navigation,
  onTransferPress,
  onAddMoneyPress,
  onBalancePress,
  onMorePress,
  onBellPress,
  onBankCardPress,
  userName,
}: HomeScreenProps) => {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState<FilterLabel>("This Week");
  const [posterIndex, setPosterIndex] = useState(0);

  const navigate = (screen: string) => {
    if (navigation && typeof navigation.navigate === "function") {
      navigation.navigate(screen);
    }
  };

  const posters = useMemo(() => POSTERS, []);

  const filteredTransactions = useMemo(() => {
    const hours = (d: Date) => (now.getTime() - d.getTime()) / (1000 * 60 * 60);
    if (activeFilter === "This Day") return TRANSACTIONS.filter((t) => hours(t.date) <= 24);
    if (activeFilter === "This Week") return TRANSACTIONS.filter((t) => hours(t.date) <= 24 * 7);
    if (activeFilter === "This Month") return TRANSACTIONS.filter((t) => hours(t.date) <= 24 * 30);
    return TRANSACTIONS.filter((t) => hours(t.date) <= 24 * 180);
  }, [activeFilter]);

  const onPosterEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    const next = Math.round(x / CARD_WIDTH);
    if (next >= 0 && next < posters.length) setPosterIndex(next);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 130 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileSection} onPress={() => navigate("ProfileTab")}>
          <View style={styles.avatarPlaceholder}>
            <User color={colors.textSecondary} size={20} />
          </View>
          <View style={styles.greetingContainer}>
            <Text style={styles.nameText}>{userName || "Pratham P N"}</Text>
            <Text style={styles.greetingText}>Welcome Back!</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.bellBtn} onPress={() => (onBellPress ? onBellPress() : undefined)}>
          <Bell color={colors.text} size={20} />
        </TouchableOpacity>
      </View>

      <View style={styles.posterWrap}>
        <ScrollView
          horizontal
          pagingEnabled
          snapToInterval={CARD_WIDTH}
          decelerationRate="fast"
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onPosterEnd}
          contentContainerStyle={styles.posterContent}
        >
          {posters.map((poster) => (
            <TouchableOpacity
              key={poster.id}
              activeOpacity={0.9}
              style={styles.posterCard}
              onPress={() => (onBankCardPress ? onBankCardPress() : undefined)}
            >
              <View style={styles.posterLeft}>
                <View style={styles.bankLogo}>
                  <Text style={styles.bankLogoText}>{poster.bank.slice(0, 1)}</Text>
                </View>
                <View>
                  <Text style={styles.posterBank}>
                    {poster.bank} <Text style={styles.posterLabel}>- {poster.label}</Text>
                  </Text>
                  <Text style={styles.posterAccount}>{poster.account}</Text>
                  <Text style={styles.posterNote}>{poster.note}</Text>
                </View>
              </View>
              <View style={styles.posterDivider} />
              <View style={styles.posterRight}>
                <Text style={styles.posterAction}>{poster.action}</Text>
                <View style={styles.posterArrow}>
                  <ArrowRight color={colors.text} size={16} />
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.posterDots}>
          {posters.map((p, i) => (
            <View key={p.id} style={[styles.dot, i === posterIndex ? styles.dotActive : null]} />
          ))}
        </View>
      </View>

      <View style={styles.quickActionsContainer}>
        <View style={styles.actionItem}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => (onAddMoneyPress ? onAddMoneyPress() : undefined)}>
            <ArrowDownToLine color={colors.text} size={20} />
          </TouchableOpacity>
          <Text style={styles.actionText}>Add Money</Text>
        </View>

        <View style={styles.actionItem}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => (onBalancePress ? onBalancePress() : undefined)}>
            <Text style={styles.currencyText}>INR</Text>
          </TouchableOpacity>
          <Text style={styles.actionText}>Balance</Text>
        </View>

        <View style={styles.actionItem}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => (onTransferPress ? onTransferPress() : navigate("EnterUpiId"))}
          >
            <ArrowUpFromLine color={colors.text} size={20} />
          </TouchableOpacity>
          <Text style={styles.actionText}>Transfer</Text>
        </View>

        <View style={styles.actionItem}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => (onMorePress ? onMorePress() : undefined)}>
            <LayoutGrid color={colors.text} size={20} />
          </TouchableOpacity>
          <Text style={styles.actionText}>More</Text>
        </View>
      </View>

      <View style={styles.activityHeader}>
        <Text style={styles.sectionTitle}>Recent activity</Text>
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map((filter) =>
          filter === activeFilter ? (
            <View key={filter} style={styles.activeFilter}>
              <Text style={styles.activeFilterText}>{filter}</Text>
            </View>
          ) : (
            <TouchableOpacity key={filter} onPress={() => setActiveFilter(filter)}>
              <Text style={styles.inactiveFilter}>{filter}</Text>
            </TouchableOpacity>
          ),
        )}
      </View>

      <View style={styles.transactions}>
        {filteredTransactions.map((tx) => (
          <View key={tx.id} style={styles.txItem}>
            <View style={[styles.txIconContainer, { backgroundColor: tx.direction === "out" ? "#1E1E2A" : "#2A2E1A" }]}>
              {tx.direction === "out" ? (
                <ArrowUpRight color="#7b61ff" size={24} />
              ) : (
                <ArrowDownLeft color={colors.primary} size={24} />
              )}
            </View>
            <View style={styles.txDetails}>
              <Text style={styles.txTitle}>
                {tx.direction === "out" ? "To" : "From"} {tx.party} - <Text style={styles.txCategory}>{tx.category}</Text>
              </Text>
              <Text style={styles.txDate}>
                {tx.date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
              </Text>
            </View>
            <Text style={tx.direction === "out" ? styles.txAmountNegative : styles.txAmountPositive}>
              {tx.direction === "out" ? "-" : "+"}INR {tx.amount}
            </Text>
          </View>
        ))}

        {filteredTransactions.length === 0 && (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyText}>No transactions in this range</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginTop: 4,
  },
  profileSection: { flexDirection: "row", alignItems: "center" },
  avatarPlaceholder: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    marginRight: 12,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  greetingContainer: { justifyContent: "center" },
  nameText: { color: colors.text, fontSize: 16, fontWeight: "700", marginBottom: 2 },
  greetingText: { color: colors.textSecondary, fontSize: 12 },
  bellBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    justifyContent: "center",
    alignItems: "center",
  },
  posterWrap: { marginTop: 16 },
  posterContent: { paddingHorizontal: 20 },
  posterCard: {
    width: CARD_WIDTH,
    backgroundColor: colors.surfaceLight,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginRight: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  posterLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  bankLogo: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  bankLogoText: { color: colors.primary, fontSize: 16, fontWeight: "800" },
  posterBank: { color: colors.text, fontSize: 18, fontWeight: "700" },
  posterLabel: { color: colors.textSecondary, fontSize: 12, fontWeight: "600" },
  posterAccount: { color: colors.textSecondary, marginTop: 2, fontSize: 12 },
  posterNote: { color: colors.primary, marginTop: 4, fontSize: 11, fontWeight: "600" },
  posterDivider: { width: 1, alignSelf: "stretch", backgroundColor: colors.border, marginHorizontal: 12 },
  posterRight: { alignItems: "flex-start", width: 78 },
  posterAction: { color: colors.text, fontSize: 14, fontWeight: "700" },
  posterArrow: {
    marginTop: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  posterDots: { flexDirection: "row", justifyContent: "center", marginTop: 12 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.textSecondary, opacity: 0.5, marginHorizontal: 4 },
  dotActive: { width: 22, opacity: 1, backgroundColor: colors.text },
  quickActionsContainer: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20, marginTop: 24 },
  actionItem: { alignItems: "center", width: "23%" },
  actionBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderMuted,
  },
  actionText: { color: colors.textSecondary, fontSize: 12, fontWeight: "500", textAlign: "center" },
  currencyText: { color: colors.primary, fontWeight: "800", fontSize: 14 },
  activityHeader: { paddingHorizontal: 20, marginTop: 34, marginBottom: 16 },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: "700" },
  filterRow: { flexDirection: "row", paddingHorizontal: 20, marginBottom: 24, justifyContent: "space-between" },
  activeFilter: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 16 },
  activeFilterText: { color: colors.background, fontWeight: "700", fontSize: 12 },
  inactiveFilter: { color: colors.textSecondary, fontSize: 12, alignSelf: "center" },
  transactions: { paddingHorizontal: 20 },
  txItem: { flexDirection: "row", alignItems: "center", marginBottom: 24 },
  txIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  txDetails: { flex: 1 },
  txTitle: { color: colors.text, fontSize: 16, fontWeight: "600", marginBottom: 4 },
  txCategory: { color: colors.textSecondary, fontWeight: "400" },
  txDate: { color: colors.textSecondary, fontSize: 12 },
  txAmountNegative: { color: colors.text, fontSize: 16, fontWeight: "700" },
  txAmountPositive: { color: colors.text, fontSize: 16, fontWeight: "700" },
  emptyWrap: {
    paddingVertical: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  emptyText: { color: colors.textSecondary },
});
