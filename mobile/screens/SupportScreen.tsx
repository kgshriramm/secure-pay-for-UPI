import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ArrowLeft, ChevronDown, ChevronUp, Mail, MessageSquare, Phone } from "lucide-react-native";

import { colors } from "../theme/colors";

type Props = {
  onBack: () => void;
};

const FAQS = [
  { q: "How do I change my UPI PIN?", a: "Go to Settings and use Change PIN option." },
  { q: "What if I made a wrong payment?", a: "Open transaction details and raise dispute quickly." },
  { q: "How is risk score calculated?", a: "AI uses multiple fraud signals including call-active and link trust." },
];

export function SupportScreen({ onBack }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const [message, setMessage] = useState("");

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft color={colors.text} size={20} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Support</Text>
          <Text style={styles.headerSub}>We are here to help</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.section}>CONTACT</Text>
        <View style={styles.card}>
          <Row icon={<Mail color={colors.primary} size={16} />} title="support@securepay.in" sub="Email support" />
          <Divider />
          <Row icon={<Phone color={colors.primary} size={16} />} title="1800-123-4567" sub="Mon-Sat, 9 AM to 6 PM" />
        </View>

        <Text style={styles.section}>MESSAGE</Text>
        <View style={styles.cardPad}>
          <View style={styles.messageHead}>
            <MessageSquare color={colors.primary} size={16} />
            <Text style={styles.messageLabel}>Describe your issue</Text>
          </View>
          <TextInput
            value={message}
            onChangeText={setMessage}
            style={styles.messageInput}
            multiline
            numberOfLines={4}
            placeholder="Type your issue..."
            placeholderTextColor={colors.textSecondary}
          />
          <TouchableOpacity style={styles.sendBtn}>
            <Text style={styles.sendText}>Submit Message</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.section}>FAQ</Text>
        <View style={styles.card}>
          {FAQS.map((faq, i) => (
            <View key={faq.q}>
              <TouchableOpacity style={styles.faqRow} onPress={() => setOpen(open === i ? null : i)}>
                <Text style={styles.faqQ}>{faq.q}</Text>
                {open === i ? <ChevronUp color={colors.primary} size={16} /> : <ChevronDown color={colors.textSecondary} size={16} />}
              </TouchableOpacity>
              {open === i && <Text style={styles.faqA}>{faq.a}</Text>}
              {i < FAQS.length - 1 && <Divider />}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

function Row({ icon, title, sub }: { icon: React.ReactNode; title: string; sub: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.iconWrap}>{icon}</View>
      <View>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSub}>{sub}</Text>
      </View>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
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
  content: { padding: 16, paddingBottom: 120 },
  section: { color: colors.textSecondary, fontSize: 11, fontWeight: "700", marginBottom: 8, marginTop: 4 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 12,
  },
  cardPad: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 10, padding: 12 },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.surfaceLight,
  },
  rowTitle: { color: colors.text, fontWeight: "700" },
  rowSub: { color: colors.textSecondary, fontSize: 12 },
  divider: { height: 1, backgroundColor: colors.borderMuted, marginHorizontal: 12 },
  messageHead: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  messageLabel: { color: colors.text, fontWeight: "700" },
  messageInput: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceLight,
    borderRadius: 10,
    color: colors.text,
    paddingHorizontal: 10,
    paddingVertical: 10,
    textAlignVertical: "top",
  },
  sendBtn: { marginTop: 10, backgroundColor: colors.primary, borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  sendText: { color: colors.background, fontWeight: "800" },
  faqRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 12, gap: 8 },
  faqQ: { flex: 1, color: colors.text, fontWeight: "700", fontSize: 13 },
  faqA: { color: colors.textSecondary, paddingHorizontal: 12, paddingBottom: 12, lineHeight: 18 },
});
