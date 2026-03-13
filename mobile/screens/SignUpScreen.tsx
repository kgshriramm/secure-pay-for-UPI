import React, { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../theme/colors";
import { DEFAULT_API_BASE } from "../utils/apiBase";

export type AuthUser = {
  user_id: string;
  full_name: string;
  phone_number: string;
};

type AuthSession = {
  access_token: string;
  token_type: string;
  user: AuthUser;
};

type Props = {
  onSwitchToLogin: () => void;
  onAuthenticated: (session: AuthSession, apiBase: string) => void;
};

export function SignUpScreen({ onSwitchToLogin, onAuthenticated }: Props) {
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(
    () => fullName.trim().length > 1 && phone.trim().length >= 10 && pin.length >= 4 && confirmPin.length >= 4 && !loading,
    [fullName, phone, pin, confirmPin, loading],
  );

  const signUp = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${apiBase}/api/v1/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName.trim(),
          phone_number: phone.trim(),
          pin,
          confirm_pin: confirmPin,
        }),
      });
      const body = await res.json();
      if (!res.ok) {
        throw new Error(body?.detail ?? "Sign up failed");
      }
      onAuthenticated(body as AuthSession, apiBase);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.card}>
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.sub}>Sign up with phone number and PIN.</Text>

        <Field label="API Base URL" value={apiBase} onChangeText={setApiBase} />
        <Field label="Full Name" value={fullName} onChangeText={setFullName} />
        <Field label="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <Field label="PIN" value={pin} onChangeText={setPin} keyboardType="number-pad" secureTextEntry />
        <Field label="Confirm PIN" value={confirmPin} onChangeText={setConfirmPin} keyboardType="number-pad" secureTextEntry />

        {!!error && <Text style={styles.error}>{error}</Text>}

        <Pressable style={[styles.primaryBtn, !canSubmit ? styles.disabled : null]} disabled={!canSubmit} onPress={signUp}>
          {loading ? <ActivityIndicator color={colors.background} /> : <Text style={styles.primaryText}>Sign Up</Text>}
        </Pressable>

        <Pressable onPress={onSwitchToLogin} style={styles.linkBtn}>
          <Text style={styles.linkText}>Already registered? Log in</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  keyboardType?: "default" | "phone-pad" | "number-pad";
  secureTextEntry?: boolean;
};

function Field({ label, value, onChangeText, keyboardType = "default", secureTextEntry = false }: FieldProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        placeholder={label}
        placeholderTextColor={colors.textSecondary}
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background, justifyContent: "center", padding: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    padding: 16,
  },
  title: { color: colors.text, fontSize: 26, fontWeight: "800" },
  sub: { color: colors.textSecondary, marginTop: 4, marginBottom: 16 },
  fieldWrap: { marginBottom: 10 },
  label: { color: colors.text, fontWeight: "700", fontSize: 12, marginBottom: 6 },
  input: {
    backgroundColor: colors.bg,
    borderColor: colors.borderMuted,
    borderWidth: 1,
    borderRadius: 10,
    color: colors.text,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  error: { color: colors.danger, marginTop: 6, fontWeight: "700" },
  primaryBtn: {
    marginTop: 14,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  primaryText: { color: colors.background, fontWeight: "800" },
  disabled: { opacity: 0.6 },
  linkBtn: { marginTop: 10, alignItems: "center" },
  linkText: { color: colors.highlight, fontWeight: "700" },
});

