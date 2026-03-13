import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ArrowLeft, ChevronRight, CreditCard, Headset, LogOut, Settings, Shield, User } from "lucide-react-native";

import { colors } from "../theme/colors";

type Props = {
  onBack: () => void;
  onEditProfile: () => void;
  onLinkedAccounts: () => void;
  onSupport: () => void;
  onSettings: () => void;
  onSignOut: () => void;
  userName?: string;
  userPhone?: string;
};

export function ProfileScreen({
  onBack,
  onEditProfile,
  onLinkedAccounts,
  onSupport,
  onSettings,
  onSignOut,
  userName,
  userPhone,
}: Props) {
  const displayName = userName || "Pratham P N";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft color={colors.text} size={20} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Profile</Text>
          <Text style={styles.headerSub}>Manage your account</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.avatarCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{initials || "U"}</Text>
          </View>
          <Text style={styles.name}>{displayName}</Text>
          <Text style={styles.email}>{userPhone || "Not added"}</Text>
          <View style={styles.verifiedBadge}>
            <Shield color={colors.success} size={13} />
            <Text style={styles.verifiedText}>Verified Account</Text>
          </View>
        </View>

        <Text style={styles.section}>ACCOUNT</Text>
        <View style={styles.menuCard}>
          <MenuItem icon={User} title="Edit Profile" subtitle="Update name and phone" onPress={onEditProfile} />
          <Divider />
          <MenuItem icon={CreditCard} title="Linked Bank Accounts" subtitle="Manage UPI and bank links" onPress={onLinkedAccounts} />
          <Divider />
          <MenuItem icon={Settings} title="Settings" subtitle="Security and preferences" onPress={onSettings} />
        </View>

        <Text style={styles.section}>HELP</Text>
        <View style={styles.menuCard}>
          <MenuItem icon={Headset} title="Support" subtitle="Get help or report issue" onPress={onSupport} />
          <Divider />
          <MenuItem icon={LogOut} title="Sign Out" subtitle="Log out from this device" onPress={onSignOut} danger />
        </View>
      </ScrollView>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

function MenuItem({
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
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={[styles.menuIcon, danger && { backgroundColor: "#3A1E28" }]}>
        <Icon color={danger ? colors.danger : colors.primary} size={18} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuTitle, danger && { color: colors.danger }]}>{title}</Text>
        <Text style={styles.menuSub}>{subtitle}</Text>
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
  avatarCard: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    padding: 20,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surfaceLight,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: colors.primary,
    marginBottom: 10,
  },
  avatarText: { color: colors.primary, fontWeight: "800", fontSize: 20 },
  name: { color: colors.text, fontSize: 18, fontWeight: "800" },
  email: { color: colors.textSecondary, marginTop: 2, marginBottom: 8 },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: "rgba(124,242,154,0.18)",
  },
  verifiedText: { color: colors.success, fontSize: 12, fontWeight: "700" },
  section: { color: colors.textSecondary, fontSize: 11, fontWeight: "700", marginBottom: 8, marginTop: 8 },
  menuCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: 12,
  },
  menuItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 12 },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#1E1E2A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  menuTitle: { color: colors.text, fontWeight: "700", fontSize: 14 },
  menuSub: { color: colors.textSecondary, fontSize: 12, marginTop: 1 },
  divider: { height: 1, backgroundColor: colors.borderMuted, marginHorizontal: 12 },
});
