import React, { useState } from "react";
import { Alert, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";
import { ArrowLeft, Bell, ChevronRight, Globe, Lock, Moon, Shield, Smartphone, Trash2 } from "lucide-react-native";

import { colors } from "../theme/colors";

type Props = {
  onBack: () => void;
  onChangePin: () => void;
  onLanguage: () => void;
  darkMode?: boolean;
  onToggleDarkMode?: (next: boolean) => void;
};

export function SettingsScreen({ onBack, onChangePin, onLanguage, darkMode = true, onToggleDarkMode }: Props) {
  const [pushNotifications, setPushNotifications] = useState(true);
  const [fraudAlerts, setFraudAlerts] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [autoLock, setAutoLock] = useState(true);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft color={colors.text} size={20} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Settings</Text>
          <Text style={styles.headerSub}>App preferences and security</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <View style={styles.card}>
          <ToggleRow icon={Bell} title="Push Notifications" subtitle="Alerts for transactions" value={pushNotifications} onChange={setPushNotifications} />
          <Divider />
          <ToggleRow icon={Shield} title="Fraud Alerts" subtitle="High-risk payment alerts" value={fraudAlerts} onChange={setFraudAlerts} iconBg="#2A1A1A" />
        </View>

        <Text style={styles.sectionTitle}>Security</Text>
        <View style={styles.card}>
          <ToggleRow icon={Smartphone} title="Biometric Login" subtitle="Use fingerprint or face unlock" value={biometric} onChange={setBiometric} />
          <Divider />
          <ToggleRow icon={Lock} title="Auto-Lock" subtitle="Lock app after inactivity" value={autoLock} onChange={setAutoLock} />
          <Divider />
          <NavRow icon={Lock} title="Change PIN" subtitle="Update PIN" onPress={onChangePin} />
        </View>

        <Text style={styles.sectionTitle}>Appearance</Text>
        <View style={styles.card}>
          <ToggleRow
            icon={Moon}
            title="Dark Mode"
            subtitle="Switch between dark and light"
            value={darkMode}
            onChange={(next) => onToggleDarkMode?.(next)}
            iconBg="#1A1A2E"
          />
          <Divider />
          <NavRow icon={Globe} title="Language" subtitle="English (India)" onPress={onLanguage} />
        </View>

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <NavRow
            icon={Trash2}
            title="Delete Account"
            subtitle="Permanently remove account data"
            danger
            onPress={() =>
              Alert.alert("Delete Account", "This action cannot be undone.", [
                { text: "Cancel", style: "cancel" },
                { text: "Delete", style: "destructive" },
              ])
            }
          />
        </View>
      </ScrollView>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

function ToggleRow({
  icon: Icon,
  title,
  subtitle,
  value,
  onChange,
  iconBg = "#1E1E2A",
}: {
  icon: any;
  title: string;
  subtitle: string;
  value: boolean;
  onChange: (v: boolean) => void;
  iconBg?: string;
}) {
  return (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: iconBg }]}>
        <Icon color={colors.primary} size={18} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSub}>{subtitle}</Text>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ false: colors.borderMuted, true: "#7CF29A88" }} thumbColor={value ? colors.primary : colors.textSecondary} />
    </View>
  );
}

function NavRow({
  icon: Icon,
  title,
  subtitle,
  onPress,
  danger = false,
}: {
  icon: any;
  title: string;
  subtitle: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.row} onPress={onPress}>
      <View style={[styles.rowIcon, danger ? { backgroundColor: "#3A1E28" } : null]}>
        <Icon color={danger ? colors.danger : colors.primary} size={18} />
      </View>
      <View style={styles.rowText}>
        <Text style={[styles.rowTitle, danger ? { color: colors.danger } : null]}>{title}</Text>
        <Text style={styles.rowSub}>{subtitle}</Text>
      </View>
      <ChevronRight color={colors.textSecondary} size={18} />
    </TouchableOpacity>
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
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: "800" },
  headerSub: { color: colors.textSecondary, fontSize: 12 },
  content: { padding: 16, paddingBottom: 120 },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 8,
    marginTop: 6,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    overflow: "hidden",
  },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 12 },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#1E1E2A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  rowText: { flex: 1 },
  rowTitle: { color: colors.text, fontSize: 14, fontWeight: "700", marginBottom: 1 },
  rowSub: { color: colors.textSecondary, fontSize: 12 },
  divider: { height: 1, backgroundColor: colors.borderMuted, marginHorizontal: 12 },
});
