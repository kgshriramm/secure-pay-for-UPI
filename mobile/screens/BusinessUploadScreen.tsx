import React, { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, UploadCloud } from "lucide-react-native";

import { colors } from "../theme/colors";
import { DEFAULT_API_BASE } from "../utils/apiBase";

type Props = {
  onBack: () => void;
};

type IngestResponse = {
  status: string;
  chunks_indexed: number;
};

const SAMPLE_INVOICE = [
  "Invoice ID: INV-2026-041",
  "Vendor: Logistics Co.",
  "Date: 2026-03-10",
  "Amount: INR 25000",
  "Category: Shipping",
  "Notes: Weekly distribution charges for South region.",
].join("\n");

export function BusinessUploadScreen({ onBack }: Props) {
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE);
  const [businessId, setBusinessId] = useState("demo-business-1");
  const [documentId, setDocumentId] = useState(`invoice-${Date.now()}`);
  const [content, setContent] = useState(SAMPLE_INVOICE);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IngestResponse | null>(null);

  const canSubmit = useMemo(
    () => !loading && businessId.trim().length > 0 && documentId.trim().length > 0 && content.trim().length > 20,
    [loading, businessId, documentId, content],
  );

  const submit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${apiBase}/api/v1/business/ingest`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_id: businessId.trim(),
          document_id: documentId.trim(),
          content: content.trim(),
        }),
      });

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Ingest failed (${res.status}): ${body}`);
      }

      const data = (await res.json()) as IngestResponse;
      setResult(data);
      setDocumentId(`invoice-${Date.now()}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={onBack} style={styles.backBtn}>
          <ArrowLeft color={colors.text} size={18} />
        </Pressable>
        <Text style={styles.headerTitle}>Upload Invoice</Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.helper}>Ingest financial documents into pgvector for Business RAG.</Text>

        <View style={styles.card}>
          <Field label="API Base URL" value={apiBase} onChangeText={setApiBase} />
          <Field label="Business ID" value={businessId} onChangeText={setBusinessId} />
          <Field label="Document ID" value={documentId} onChangeText={setDocumentId} />
          <Field label="Invoice Content" value={content} onChangeText={setContent} multiline />

          <Pressable style={[styles.uploadBtn, !canSubmit ? styles.disabled : null]} onPress={submit} disabled={!canSubmit}>
            {loading ? <ActivityIndicator color={colors.background} /> : <UploadCloud color={colors.background} size={18} />}
            <Text style={styles.uploadText}>{loading ? "Uploading..." : "Upload and Index"}</Text>
          </Pressable>

          {result && (
            <View style={styles.resultCard}>
              <Text style={styles.resultText}>Status: {result.status}</Text>
              <Text style={styles.resultText}>Chunks Indexed: {result.chunks_indexed}</Text>
            </View>
          )}

          {error && <Text style={styles.error}>Error: {error}</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (next: string) => void;
  multiline?: boolean;
};

function Field({ label, value, onChangeText, multiline = false }: FieldProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={label}
        placeholderTextColor={colors.textSecondary}
        style={[styles.input, multiline ? styles.multiline : null]}
        multiline={multiline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: colors.borderMuted,
    backgroundColor: colors.bg,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { color: colors.text, fontSize: 18, fontWeight: "800" },
  content: { padding: 16, paddingBottom: 120 },
  helper: { color: colors.textSecondary, marginBottom: 10 },
  card: {
    backgroundColor: colors.bgLight,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 14,
    padding: 12,
  },
  fieldWrap: { marginBottom: 10 },
  label: { color: colors.text, marginBottom: 6, fontWeight: "700", fontSize: 12 },
  input: {
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  multiline: { minHeight: 130, textAlignVertical: "top" },
  uploadBtn: {
    marginTop: 4,
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  uploadText: { color: colors.background, fontWeight: "800", fontSize: 14 },
  resultCard: {
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    backgroundColor: colors.surface,
  },
  resultText: { color: colors.text, lineHeight: 20, fontWeight: "600" },
  error: { marginTop: 10, color: colors.danger, fontWeight: "700" },
  disabled: { opacity: 0.6 },
});
