import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ArrowLeft, Phone, User } from "lucide-react-native";

import { colors } from "../theme/colors";

type Props = {
  onBack: () => void;
  initialName?: string;
  initialPhone?: string;
  onSave?: (payload: { fullName: string; phoneNumber: string }) => void;
};

export function EditProfileScreen({ onBack, initialName, initialPhone, onSave }: Props) {
  const [name, setName] = useState(initialName || "Pratham P N");
  const [phone, setPhone] = useState(initialPhone || "+91 98765 43210");

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft color={colors.text} size={20} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <Text style={styles.headerSub}>Update your details</Text>
        </View>
      </View>

      <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Field label="Full Name" icon={<User color={colors.textSecondary} size={16} />} value={name} onChange={setName} />
        <Field label="Phone" icon={<Phone color={colors.textSecondary} size={16} />} value={phone} onChange={setPhone} />

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={() => {
            onSave?.({ fullName: name.trim(), phoneNumber: phone.trim() });
            onBack();
          }}
        >
          <Text style={styles.saveText}>Save Changes</Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </View>
  );
}

function Field({
  label,
  icon,
  value,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputRow}>
        {icon}
        <TextInput value={value} onChangeText={onChange} style={styles.input} placeholderTextColor={colors.textSecondary} />
      </View>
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
  content: { padding: 16 },
  fieldWrap: { marginBottom: 12 },
  label: { color: colors.textSecondary, fontSize: 12, fontWeight: "700", marginBottom: 6 },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 10,
  },
  input: { flex: 1, color: colors.text, paddingVertical: 12 },
  saveBtn: {
    marginTop: 10,
    backgroundColor: colors.primary,
    borderRadius: 12,
    alignItems: "center",
    paddingVertical: 14,
  },
  saveText: { color: colors.background, fontWeight: "800" },
});
