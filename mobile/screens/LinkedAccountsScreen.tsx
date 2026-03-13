import React, { useState } from "react";
import { Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ArrowLeft, Building2, CheckCircle2, Plus, Trash2, X } from "lucide-react-native";

import { colors } from "../theme/colors";

type Props = {
  onBack: () => void;
};

type Account = {
  id: string;
  bank: string;
  accountNo: string;
  ifsc: string;
  primary: boolean;
};

const initial: Account[] = [
  { id: "1", bank: "HDFC Bank", accountNo: "**** **** 4321", ifsc: "HDFC0001234", primary: true },
  { id: "2", bank: "SBI", accountNo: "**** **** 8765", ifsc: "SBIN0005678", primary: false },
];

export function LinkedAccountsScreen({ onBack }: Props) {
  const [accounts, setAccounts] = useState(initial);
  const [showAdd, setShowAdd] = useState(false);
  const [bank, setBank] = useState("");
  const [accountNo, setAccountNo] = useState("");
  const [ifsc, setIfsc] = useState("");

  const setPrimary = (id: string) => setAccounts((prev) => prev.map((a) => ({ ...a, primary: a.id === id })));
  const remove = (id: string) => setAccounts((prev) => prev.filter((a) => !(a.id === id && !a.primary)));

  const add = () => {
    if (!bank.trim() || !accountNo.trim() || !ifsc.trim()) return;
    setAccounts((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        bank,
        accountNo: `**** **** ${accountNo.slice(-4)}`,
        ifsc: ifsc.toUpperCase(),
        primary: false,
      },
    ]);
    setBank("");
    setAccountNo("");
    setIfsc("");
    setShowAdd(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft color={colors.text} size={20} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Linked Accounts</Text>
          <Text style={styles.headerSub}>Manage your bank links</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
          <Plus color={colors.background} size={18} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {accounts.map((a) => (
          <View key={a.id} style={styles.card}>
            <View style={styles.iconWrap}>
              <Building2 color={colors.primary} size={18} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.rowTop}>
                <Text style={styles.bank}>{a.bank}</Text>
                {a.primary && <Text style={styles.primary}>Primary</Text>}
              </View>
              <Text style={styles.meta}>{a.accountNo}</Text>
              <Text style={styles.meta}>IFSC: {a.ifsc}</Text>
            </View>
            <View style={styles.actions}>
              {!a.primary && (
                <TouchableOpacity onPress={() => setPrimary(a.id)}>
                  <CheckCircle2 color={colors.success} size={18} />
                </TouchableOpacity>
              )}
              {!a.primary && (
                <TouchableOpacity onPress={() => remove(a.id)}>
                  <Trash2 color={colors.danger} size={18} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal visible={showAdd} transparent animationType="slide" onRequestClose={() => setShowAdd(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHead}>
              <Text style={styles.modalTitle}>Add Account</Text>
              <TouchableOpacity onPress={() => setShowAdd(false)}>
                <X color={colors.textSecondary} size={20} />
              </TouchableOpacity>
            </View>
            <Input label="Bank" value={bank} onChange={setBank} />
            <Input label="Account Number" value={accountNo} onChange={setAccountNo} />
            <Input label="IFSC" value={ifsc} onChange={setIfsc} />
            <TouchableOpacity style={styles.saveBtn} onPress={add}>
              <Text style={styles.saveText}>Link Account</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Input({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput value={value} onChangeText={onChange} style={styles.input} placeholderTextColor={colors.textSecondary} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderMuted,
  },
  backBtn: { padding: 4 },
  headerTitle: { color: colors.text, fontWeight: "800", fontSize: 18 },
  headerSub: { color: colors.textSecondary, fontSize: 12 },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  content: { padding: 16, paddingBottom: 120 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceLight,
    marginRight: 10,
  },
  rowTop: { flexDirection: "row", alignItems: "center", gap: 6 },
  bank: { color: colors.text, fontWeight: "700" },
  primary: { color: colors.primary, fontSize: 11, fontWeight: "700" },
  meta: { color: colors.textSecondary, fontSize: 12 },
  actions: { gap: 8, marginLeft: 8 },
  modalOverlay: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.6)" },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  modalHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  modalTitle: { color: colors.text, fontWeight: "800", fontSize: 17 },
  inputLabel: { color: colors.textSecondary, fontSize: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    color: colors.text,
    backgroundColor: colors.surfaceLight,
  },
  saveBtn: { marginTop: 8, backgroundColor: colors.primary, borderRadius: 12, alignItems: "center", paddingVertical: 13 },
  saveText: { color: colors.background, fontWeight: "800" },
});
