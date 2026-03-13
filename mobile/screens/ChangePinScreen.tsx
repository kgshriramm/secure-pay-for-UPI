import React, { useRef, useState } from "react";
import { StyleSheet, Text, TextInput, TouchableOpacity, Vibration, View } from "react-native";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react-native";

import { colors } from "../theme/colors";

type Props = { onBack: () => void };
type Step = "current" | "new" | "confirm" | "done";

const CURRENT_PIN = "123456";

export function ChangePinScreen({ onBack }: Props) {
  const [step, setStep] = useState<Step>("current");
  const [newPin, setNewPin] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<TextInput>(null);

  const handleChange = (val: string) => {
    const digits = val.replace(/[^0-9]/g, "").slice(0, 6);
    setInputValue(digits);
    setError("");

    if (digits.length !== 6) return;

    if (step === "current") {
      if (digits !== CURRENT_PIN) {
        setError("Incorrect PIN.");
        setInputValue("");
        Vibration.vibrate(120);
        return;
      }
      setInputValue("");
      setStep("new");
      return;
    }

    if (step === "new") {
      setNewPin(digits);
      setInputValue("");
      setStep("confirm");
      return;
    }

    if (step === "confirm") {
      if (digits !== newPin) {
        setError("PINs do not match.");
        setInputValue("");
        Vibration.vibrate(120);
        return;
      }
      setStep("done");
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft color={colors.text} size={20} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Change PIN</Text>
          <Text style={styles.headerSub}>Secure your transactions</Text>
        </View>
      </View>

      <View style={styles.body}>
        {step === "done" ? (
          <>
            <CheckCircle2 color={colors.success} size={72} />
            <Text style={styles.doneTitle}>PIN Updated</Text>
            <TouchableOpacity style={styles.doneBtn} onPress={onBack}>
              <Text style={styles.doneBtnText}>Back to Settings</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={styles.lockCircle}>
              <Lock color={colors.primary} size={30} />
            </View>
            <Text style={styles.title}>{step === "current" ? "Enter Current PIN" : step === "new" ? "Set New PIN" : "Confirm New PIN"}</Text>
            <PinDots filled={inputValue.length} />
            {!!error && <Text style={styles.error}>{error}</Text>}

            <TextInput ref={inputRef} style={styles.hiddenInput} value={inputValue} onChangeText={handleChange} keyboardType="number-pad" maxLength={6} autoFocus caretHidden />
            <TouchableOpacity style={styles.tapArea} onPress={() => inputRef.current?.focus()}>
              <Text style={styles.tapText}>Tap to enter PIN</Text>
            </TouchableOpacity>

            <View style={styles.pad}>
              {["1","2","3","4","5","6","7","8","9","","0","<"].map((k, i) => (
                <TouchableOpacity
                  key={`${k}-${i}`}
                  style={[styles.key, k === "" ? { opacity: 0 } : null]}
                  disabled={k === ""}
                  onPress={() => {
                    if (k === "<") {
                      handleChange(inputValue.slice(0, -1));
                    } else {
                      handleChange(inputValue + k);
                    }
                  }}
                >
                  <Text style={styles.keyText}>{k}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}
      </View>
    </View>
  );
}

function PinDots({ filled }: { filled: number }) {
  return (
    <View style={styles.dots}>
      {[0,1,2,3,4,5].map((i) => <View key={i} style={[styles.dot, i < filled ? styles.dotFill : null]} />)}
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
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: "800" },
  headerSub: { color: colors.textSecondary, fontSize: 12 },
  body: { flex: 1, alignItems: "center", paddingTop: 36, paddingHorizontal: 20 },
  lockCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  title: { color: colors.text, fontSize: 22, fontWeight: "800", marginBottom: 12 },
  dots: { flexDirection: "row", gap: 14, marginBottom: 10 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.border },
  dotFill: { backgroundColor: colors.primary, borderColor: colors.primary },
  error: { color: colors.danger, marginBottom: 8 },
  hiddenInput: { position: "absolute", width: 1, height: 1, opacity: 0 },
  tapArea: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLight,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 14,
  },
  tapText: { color: colors.textSecondary, fontSize: 12 },
  pad: { width: 270, flexDirection: "row", flexWrap: "wrap", gap: 10, justifyContent: "center" },
  key: {
    width: 80,
    height: 60,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  keyText: { color: colors.text, fontSize: 24, fontWeight: "700" },
  doneTitle: { color: colors.text, fontSize: 24, fontWeight: "800", marginTop: 14, marginBottom: 12 },
  doneBtn: { backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 22, paddingVertical: 12 },
  doneBtnText: { color: colors.background, fontWeight: "800" },
});
