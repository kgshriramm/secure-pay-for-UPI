import React, { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArrowLeft, Bot, Send, User } from "lucide-react-native";

import { colors } from "../theme/colors";
import { DEFAULT_API_BASE } from "../utils/apiBase";

type Props = {
  onBack: () => void;
};

type BusinessQueryResponse = {
  answer: string;
  supporting_chunks: string[];
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  chunks?: string[];
};

export function BusinessAgentScreen({ onBack }: Props) {
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE);
  const [businessId, setBusinessId] = useState("demo-business-1");
  const [question, setQuestion] = useState("Which vendor costs the most?");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const canAsk = useMemo(() => !loading && businessId.trim().length > 0 && question.trim().length > 0, [loading, businessId, question]);

  const ask = async () => {
    const q = question.trim();
    if (!q) return;

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: "user", text: q };
    setMessages((prev) => [...prev, userMsg]);
    setQuestion("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${apiBase}/api/v1/business/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business_id: businessId.trim(), question: q }),
      });

      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Query failed (${res.status}): ${body}`);
      }

      const data = (await res.json()) as BusinessQueryResponse;
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: data.answer,
        chunks: data.supporting_chunks,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Query failed");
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
        <Text style={styles.headerTitle}>Business Agent</Text>
        <View style={styles.backBtn} />
      </View>

      <View style={styles.topControls}>
        <Field label="API Base URL" value={apiBase} onChangeText={setApiBase} />
        <Field label="Business ID" value={businessId} onChangeText={setBusinessId} />
      </View>

      <ScrollView contentContainerStyle={styles.chatBody}>
        {messages.length === 0 ? (
          <View style={styles.emptyState}>
            <Bot color={colors.primary} size={32} />
            <Text style={styles.emptyTitle}>Ask grounded business questions</Text>
            <Text style={styles.emptySub}>Example: Why did expenses increase last month?</Text>
          </View>
        ) : (
          messages.map((msg) => (
            <View key={msg.id} style={[styles.bubble, msg.role === "user" ? styles.userBubble : styles.botBubble]}>
              <View style={styles.bubbleHead}>
                {msg.role === "user" ? <User color={colors.background} size={14} /> : <Bot color={colors.primary} size={14} />}
                <Text style={[styles.bubbleRole, msg.role === "user" ? styles.userRole : styles.botRole]}>
                  {msg.role === "user" ? "You" : "Agent"}
                </Text>
              </View>
              <Text style={[styles.bubbleText, msg.role === "user" ? styles.userText : styles.botText]}>{msg.text}</Text>
              {msg.role === "assistant" && msg.chunks && msg.chunks.length > 0 && (
                <View style={styles.chunkWrap}>
                  <Text style={styles.chunkTitle}>Supporting Chunks</Text>
                  {msg.chunks.slice(0, 3).map((c, i) => (
                    <Text key={`${msg.id}-c-${i}`} style={styles.chunkText} numberOfLines={2}>
                      {i + 1}. {c}
                    </Text>
                  ))}
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>

      <View style={styles.composerWrap}>
        {error && <Text style={styles.error}>Error: {error}</Text>}
        <View style={styles.composerRow}>
          <TextInput
            value={question}
            onChangeText={setQuestion}
            placeholder="Ask about vendors, trends, expense categories..."
            placeholderTextColor={colors.textSecondary}
            style={styles.input}
            multiline
          />
          <Pressable style={[styles.sendBtn, !canAsk ? styles.disabled : null]} onPress={ask} disabled={!canAsk}>
            {loading ? <ActivityIndicator color={colors.background} /> : <Send color={colors.background} size={16} />}
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChangeText: (next: string) => void;
};

function Field({ label, value, onChangeText }: FieldProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} style={styles.fieldInput} placeholder={label} placeholderTextColor={colors.textSecondary} />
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

  topControls: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
    backgroundColor: colors.surfaceLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderMuted,
  },
  fieldWrap: { marginBottom: 8 },
  fieldLabel: { color: colors.text, fontSize: 11, fontWeight: "700", marginBottom: 4 },
  fieldInput: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: colors.text,
  },

  chatBody: { padding: 14, paddingBottom: 120 },
  emptyState: {
    marginTop: 40,
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },
  emptyTitle: { color: colors.text, fontWeight: "700", fontSize: 16 },
  emptySub: { color: colors.textSecondary, textAlign: "center" },

  bubble: {
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    marginLeft: 34,
  },
  botBubble: {
    backgroundColor: colors.surface,
    borderColor: colors.borderMuted,
    marginRight: 24,
  },
  bubbleHead: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  bubbleRole: { fontSize: 12, fontWeight: "800" },
  userRole: { color: colors.background },
  botRole: { color: colors.primary },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  userText: { color: colors.background, fontWeight: "600" },
  botText: { color: colors.text },

  chunkWrap: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.borderMuted,
    paddingTop: 8,
  },
  chunkTitle: { color: colors.textSecondary, fontSize: 11, fontWeight: "700", marginBottom: 4 },
  chunkText: { color: colors.textSecondary, fontSize: 11, marginBottom: 3 },

  composerWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderMuted,
    backgroundColor: colors.bg,
  },
  composerRow: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 110,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 12,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: 10,
    paddingVertical: 10,
    textAlignVertical: "top",
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
  },
  disabled: { opacity: 0.6 },
  error: { color: colors.danger, fontSize: 12, marginBottom: 6, fontWeight: "700" },
});
