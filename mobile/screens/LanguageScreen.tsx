import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { ArrowLeft, Check } from "lucide-react-native";

import { colors } from "../theme/colors";

type Props = { onBack: () => void };

const LANGUAGES = [
  { code: "en-IN", name: "English", region: "India" },
  { code: "hi-IN", name: "Hindi", region: "Hindi" },
  { code: "te-IN", name: "Telugu", region: "Telugu" },
  { code: "ta-IN", name: "Tamil", region: "Tamil" },
  { code: "kn-IN", name: "Kannada", region: "Kannada" },
];

export function LanguageScreen({ onBack }: Props) {
  const [selected, setSelected] = useState("en-IN");

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft color={colors.text} size={20} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Language</Text>
          <Text style={styles.headerSub}>Choose your preferred language</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          {LANGUAGES.map((lang, idx) => (
            <View key={lang.code}>
              <TouchableOpacity style={styles.row} onPress={() => setSelected(lang.code)}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.langName}>{lang.name}</Text>
                  <Text style={styles.langRegion}>{lang.region}</Text>
                </View>
                {selected === lang.code && (
                  <View style={styles.checkWrap}>
                    <Check color={colors.background} size={14} />
                  </View>
                )}
              </TouchableOpacity>
              {idx < LANGUAGES.length - 1 && <View style={styles.divider} />}
            </View>
          ))}
        </View>

        <TouchableOpacity style={styles.applyBtn} onPress={onBack}>
          <Text style={styles.applyText}>Apply Language</Text>
        </TouchableOpacity>
      </ScrollView>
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
  content: { padding: 16, paddingBottom: 120 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    marginBottom: 14,
  },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 14 },
  langName: { color: colors.text, fontWeight: "700", fontSize: 14, marginBottom: 1 },
  langRegion: { color: colors.textSecondary, fontSize: 12 },
  divider: { height: 1, backgroundColor: colors.borderMuted, marginHorizontal: 12 },
  checkWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  applyBtn: { backgroundColor: colors.primary, borderRadius: 12, alignItems: "center", paddingVertical: 14 },
  applyText: { color: colors.background, fontWeight: "800" },
});
