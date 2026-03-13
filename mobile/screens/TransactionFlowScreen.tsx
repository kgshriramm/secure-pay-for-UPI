import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import Constants from "expo-constants";
import { CameraView, useCameraPermissions } from "expo-camera";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../theme/colors";

type PayeeType = "merchant" | "personal" | "unknown";
type RiskAction = "allow" | "step_up" | "hold" | "block";
type TransactionState =
  | "initiated"
  | "scanned"
  | "parsed"
  | "risk_checked"
  | "allowed"
  | "step_up_required"
  | "on_hold"
  | "blocked"
  | "settled"
  | "failed";

type ScanResponse = {
  is_valid: boolean;
  payee: {
    upi_id: string;
    name: string | null;
    payee_type: PayeeType;
    is_merchant: boolean;
    merchant_code: string | null;
  } | null;
  amount: number | null;
  note: string | null;
  warnings: string[];
};

type TransactionDecision = {
  risk_score: number;
  risk_status: string;
  action: RiskAction;
  reasons: string[];
  recommended_action: string;
};

type TransactionRiskFeatures = {
  new_payee: boolean;
  high_amount_vs_user_baseline: boolean;
  unusual_time: boolean;
  suspicious_note: boolean;
  call_active: boolean;
  untrusted_source_link: boolean;
  rapid_retries: boolean;
  payee_type: PayeeType;
};

type CreateTransactionResponse = {
  transaction_id: string;
  state: TransactionState;
  decision: TransactionDecision;
  risk_features: TransactionRiskFeatures;
  payee_type: PayeeType;
  is_merchant: boolean;
  requires_step_up: boolean;
};

type TransactionStatusResponse = {
  transaction_id: string;
  state: TransactionState;
  amount: number;
  decision: TransactionDecision;
};

const detectedHost = (Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost || "").split(":")[0];
const DEFAULT_API_BASE = detectedHost ? `http://${detectedHost}:8000` : "http://10.0.2.2:8000";
const makeIdempotencyKey = () => `demo-${Date.now()}`;

type TransactionFlowScreenProps = {
  autoOpenScannerSignal?: number;
  forcedCallActive?: boolean;
};

export function TransactionFlowScreen({ autoOpenScannerSignal = 0, forcedCallActive = false }: TransactionFlowScreenProps) {
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE);
  const [userId, setUserId] = useState("manual-user-1");
  const [payerUpiId, setPayerUpiId] = useState("alice@oksbi");
  const [sourceUrl, setSourceUrl] = useState("https://upi.mybank.com/pay");

  const [callActive, setCallActive] = useState(false);
  const effectiveCallActive = forcedCallActive || callActive;
  const [callPermissionGranted, setCallPermissionGranted] = useState(Platform.OS !== "android");

  const [scanPayload, setScanPayload] = useState("upi://pay?pa=shop@oksbi&pn=Fresh%20Store&am=1200&tn=grocery&mc=5411");
  const [idempotencyKey, setIdempotencyKey] = useState(makeIdempotencyKey());

  const [createResult, setCreateResult] = useState<CreateTransactionResponse | null>(null);
  const [statusResult, setStatusResult] = useState<TransactionStatusResponse | null>(null);
  const [popupAmount, setPopupAmount] = useState<number | null>(null);

  const [permission, requestPermission] = useCameraPermissions();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannerLocked, setScannerLocked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRiskPopup, setShowRiskPopup] = useState(false);

  const effective = statusResult ?? createResult;

  const riskColor = useMemo(() => {
    if (!effective) return colors.textSecondary;
    if (effective.decision.risk_score <= 30) return colors.success;
    if (effective.decision.risk_score <= 60) return colors.warning;
    if (effective.decision.risk_score <= 80) return "#ff7a45";
    return colors.danger;
  }, [effective]);

  const factorRows = useMemo(() => {
    if (!createResult) return [];
    const f = createResult.risk_features;
    const rows = [
      f.new_payee ? { label: "New Payee", value: "+12" } : null,
      f.high_amount_vs_user_baseline ? { label: "Unusual Amount", value: "+22" } : null,
      f.unusual_time ? { label: "Unusual Time", value: "+8" } : null,
      f.suspicious_note ? { label: "Suspicious Note", value: "+16" } : null,
      f.call_active ? { label: "Call Active", value: "+28" } : null,
      f.untrusted_source_link ? { label: "Unknown Link", value: "+24" } : null,
      f.rapid_retries ? { label: "Rapid Retries", value: "+14" } : null,
      f.payee_type === "unknown" ? { label: "Unknown Payee Type", value: "+8" } : null,
    ].filter(Boolean) as { label: string; value: string }[];

    if (rows.length === 0) rows.push({ label: "No suspicious factors", value: "+0" });
    return rows;
  }, [createResult]);

  const runRequest = async <T,>(fn: () => Promise<T>) => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Request failed";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const requestCallPermission = async () => {
    if (Platform.OS !== "android") {
      setCallPermissionGranted(true);
      return;
    }

    const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE, {
      title: "Phone State Permission",
      message: "Allow UPI Scam Guard to detect call state during payment risk checks.",
      buttonPositive: "Allow",
      buttonNegative: "Deny",
    });

    const granted = result === PermissionsAndroid.RESULTS.GRANTED;
    setCallPermissionGranted(granted);
    if (!granted) {
      setCallActive(false);
      setError("Phone state permission denied. Call-based risk boost will not auto-apply.");
    }
  };

  const onCallToggle = (next: boolean) => {
    if (forcedCallActive) {
      setError("Call is currently active from incoming-call simulation.");
      return;
    }
    if (next && Platform.OS === "android" && !callPermissionGranted) {
      setError("Grant phone permission before enabling call-active risk signal.");
      return;
    }
    setCallActive(next);
  };

  const openScanner = async () => {
    if (!permission?.granted) {
      const next = await requestPermission();
      if (!next.granted) {
        setError("Camera permission is required to scan QR codes.");
        return;
      }
    }
    setScannerLocked(false);
    setScannerOpen(true);
  };

  useEffect(() => {
    if (autoOpenScannerSignal > 0) void openScanner();
  }, [autoOpenScannerSignal]);

  const runScanToRisk = async (payload: string) => {
    const parsed = await runRequest(async () => {
      const res = await fetch(`${apiBase}/api/v1/transactions/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scan_payload: payload, source_url: sourceUrl }),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Scan failed (${res.status}): ${body}`);
      }
      return (await res.json()) as ScanResponse;
    });

    if (!parsed || !parsed.is_valid || !parsed.payee) {
      setError(parsed?.warnings?.[0] ?? "Invalid UPI QR payload.");
      return;
    }

    const parsedPayeeName = parsed.payee?.name ?? undefined;

    const created = await runRequest(async () => {
      const res = await fetch(`${apiBase}/api/v1/transactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: userId,
          payer_upi_id: payerUpiId,
          scan_payload: payload,
          source_url: sourceUrl,
          call_active: effectiveCallActive,
          idempotency_key: idempotencyKey,
          amount: parsed.amount ?? undefined,
          note: parsed.note ?? undefined,
          payee_name: parsedPayeeName,
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Create failed (${res.status}): ${body}`);
      }
      return (await res.json()) as CreateTransactionResponse;
    });

    if (created) {
      setCreateResult(created);
      setStatusResult(null);
      setPopupAmount(parsed.amount ?? null);
      setShowRiskPopup(true);
      setIdempotencyKey(makeIdempotencyKey());
    }
  };

  const onBarcodeScanned = ({ data }: { data: string }) => {
    if (scannerLocked) return;
    const normalized = (data || "").trim();
    if (!normalized) {
      setError("Scanned QR did not contain usable text.");
      return;
    }
    setScannerLocked(true);
    setScannerOpen(false);
    setScanPayload(normalized);
    void runScanToRisk(normalized);
    setTimeout(() => setScannerLocked(false), 400);
  };

  const confirmTransaction = async () => {
    if (!createResult) return;

    const data = await runRequest(async () => {
      const res = await fetch(`${apiBase}/api/v1/transactions/${createResult.transaction_id}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId }),
      });
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Confirm failed (${res.status}): ${body}`);
      }
      return (await res.json()) as TransactionStatusResponse;
    });

    if (data) {
      setStatusResult(data);
      setShowRiskPopup(false);
    }
  };

  const refreshStatus = async () => {
    if (!createResult) return;
    const data = await runRequest(async () => {
      const res = await fetch(`${apiBase}/api/v1/transactions/${createResult.transaction_id}`);
      if (!res.ok) {
        const body = await res.text();
        throw new Error(`Status fetch failed (${res.status}): ${body}`);
      }
      return (await res.json()) as TransactionStatusResponse;
    });

    if (data) setStatusResult(data);
  };

  const resetFlow = () => {
    setCreateResult(null);
    setStatusResult(null);
    setPopupAmount(null);
    setShowRiskPopup(false);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Scan and Risk Check</Text>
        <Text style={styles.subtitle}>Scan UPI QR and directly get risk assessment popup.</Text>

        <View style={styles.card}>
          <Field label="API Base URL" value={apiBase} onChangeText={setApiBase} />
          <Field label="User ID" value={userId} onChangeText={setUserId} />
          <Field label="Payer UPI ID" value={payerUpiId} onChangeText={setPayerUpiId} />
          <Field label="Source URL" value={sourceUrl} onChangeText={setSourceUrl} />
          <Field label="Scan Payload (optional manual run)" value={scanPayload} onChangeText={setScanPayload} multiline />

          <Toggle label="Call Active (Scam Signal)" value={effectiveCallActive} onValueChange={onCallToggle} disabled={forcedCallActive} />
          <View style={styles.permissionRow}>
            <Text style={styles.permissionText}>Phone Permission: {callPermissionGranted ? "Granted" : "Not Granted"}</Text>
            <Pressable style={styles.permissionBtn} onPress={() => void requestCallPermission()}>
              <Text style={styles.permissionBtnText}>Grant</Text>
            </Pressable>
          </View>

          <View style={styles.buttonRow}>
            <ActionButton label="Open QR Scanner" onPress={openScanner} disabled={loading} />
            <ActionButton label="Run Payload" onPress={() => void runScanToRisk(scanPayload)} disabled={loading} />
          </View>

          <View style={styles.buttonRow}>
            <ActionButton label="Refresh" onPress={refreshStatus} disabled={loading || !createResult} />
            <ActionButton label="Reset" onPress={resetFlow} disabled={loading} />
          </View>

          {loading && (
            <View style={styles.loaderWrap}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.loaderText}>Processing...</Text>
            </View>
          )}

          {error && <Text style={styles.error}>Error: {error}</Text>}

          {effective && (
            <View style={styles.statusCard}>
              <Text style={styles.statusLine}>Transaction: {effective.transaction_id}</Text>
              <Text style={styles.statusLine}>State: {effective.state}</Text>
              <Text style={[styles.statusScore, { color: riskColor }]}>Risk Score: {effective.decision.risk_score}/100</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {showRiskPopup && createResult && (
        <View style={styles.popupOverlay}>
          <View style={styles.popupCard}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Risk Assessment</Text>
              <Pressable onPress={() => setShowRiskPopup(false)}>
                <Text style={styles.popupClose}>X</Text>
              </Pressable>
            </View>

            <View style={styles.gaugeWrap}>
              <View style={[styles.gaugeCircle, { borderColor: riskColor }]}>
                <Text style={styles.gaugeScore}>{createResult.decision.risk_score}</Text>
                <Text style={styles.gaugeSub}>out of 100</Text>
              </View>
              <Text style={[styles.riskStatus, { color: riskColor }]}>{createResult.decision.risk_status}</Text>
              <Text style={styles.amountText}>Amount: {popupAmount != null ? `INR ${popupAmount}` : "INR -"}</Text>
            </View>

            <Text style={styles.factorTitle}>Risk Factors Used</Text>
            {factorRows.map((f) => (
              <View key={f.label} style={styles.factorRow}>
                <Text style={styles.factorLabel}>{f.label}</Text>
                <Text style={styles.factorValue}>{f.value}</Text>
              </View>
            ))}

            <View style={styles.finalRow}>
              <Text style={styles.finalLabel}>Final Risk Score</Text>
              <Text style={styles.finalValue}>{createResult.decision.risk_score}/100</Text>
            </View>

            <View style={styles.buttonRow}>
              <ActionButton label="Cancel" onPress={() => setShowRiskPopup(false)} disabled={loading} />
              <ActionButton
                label={createResult.decision.action === "allow" || createResult.decision.action === "step_up" ? "Proceed Anyway" : "Close"}
                onPress={createResult.decision.action === "allow" || createResult.decision.action === "step_up" ? confirmTransaction : () => setShowRiskPopup(false)}
                disabled={loading}
              />
            </View>
          </View>
        </View>
      )}

      {scannerOpen && (
        <View style={styles.scannerOverlay}>
          <CameraView
            style={styles.scannerCamera}
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={scannerLocked ? undefined : onBarcodeScanned}
          />
          <View style={styles.scannerHud}>
            <Text style={styles.scannerText}>Align UPI QR inside frame</Text>
            <Pressable style={styles.closeScannerButton} onPress={() => setScannerOpen(false)}>
              <Text style={styles.closeScannerText}>Close Scanner</Text>
            </Pressable>
          </View>
        </View>
      )}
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
        style={[styles.input, multiline ? styles.inputMultiline : null]}
        value={value}
        onChangeText={onChangeText}
        placeholder={label}
        placeholderTextColor={colors.textSecondary}
        multiline={multiline}
      />
    </View>
  );
}

type ToggleProps = {
  label: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
};

function Toggle({ label, value, onValueChange, disabled = false }: ToggleProps) {
  return (
    <View style={styles.toggleRow}>
      <Text style={styles.label}>{label}</Text>
      <Switch value={value} onValueChange={onValueChange} disabled={disabled} />
    </View>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  disabled: boolean;
};

function ActionButton({ label, onPress, disabled }: ButtonProps) {
  return (
    <Pressable style={[styles.button, disabled ? styles.buttonDisabled : null]} onPress={onPress} disabled={disabled}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgDark },
  container: { padding: 16, paddingBottom: 40 },
  title: { color: colors.text, fontSize: 24, fontWeight: "800" },
  subtitle: { color: colors.textSecondary, marginTop: 4, marginBottom: 12 },
  card: {
    backgroundColor: colors.bgLight,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    padding: 12,
  },
  fieldWrap: { marginBottom: 10 },
  label: { color: colors.text, marginBottom: 5, fontSize: 12, fontWeight: "700" },
  input: {
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 10,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  inputMultiline: { minHeight: 64, textAlignVertical: "top" },
  toggleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 8 },
  permissionRow: {
    marginTop: -2,
    marginBottom: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  permissionText: { color: colors.textSecondary, fontSize: 12 },
  permissionBtn: {
    borderWidth: 1,
    borderColor: colors.borderMuted,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  permissionBtnText: { color: colors.text, fontWeight: "700", fontSize: 12 },
  buttonRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  button: { flex: 1, backgroundColor: colors.primary, paddingVertical: 11, borderRadius: 10, alignItems: "center" },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: colors.bgDark, fontWeight: "700" },
  loaderWrap: { marginTop: 10, flexDirection: "row", alignItems: "center", gap: 8 },
  loaderText: { color: colors.textSecondary },
  error: { marginTop: 10, color: colors.danger, fontWeight: "600" },
  statusCard: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    borderRadius: 12,
    padding: 10,
    backgroundColor: colors.surface,
  },
  statusLine: { color: colors.textSecondary, lineHeight: 20 },
  statusScore: { fontWeight: "800", fontSize: 18, marginTop: 4 },
  popupOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.65)",
    justifyContent: "center",
    padding: 16,
  },
  popupCard: {
    backgroundColor: colors.bgLight,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    padding: 14,
  },
  popupHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  popupTitle: { color: colors.text, fontSize: 28, fontWeight: "800" },
  popupClose: { color: colors.textSecondary, fontSize: 22 },
  gaugeWrap: {
    marginTop: 14,
    backgroundColor: "#1f2a1f",
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
  },
  gaugeCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 10,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.bgLight,
  },
  gaugeScore: { color: colors.text, fontSize: 42, fontWeight: "800" },
  gaugeSub: { color: colors.textSecondary, fontSize: 12 },
  riskStatus: { marginTop: 10, fontSize: 20, fontWeight: "700" },
  amountText: { marginTop: 4, color: colors.text, fontSize: 18, fontWeight: "700" },
  factorTitle: { marginTop: 14, color: colors.text, fontSize: 18, fontWeight: "800" },
  factorRow: {
    marginTop: 8,
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderMuted,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  factorLabel: { color: colors.text, fontWeight: "600" },
  factorValue: { color: colors.primary, fontWeight: "700" },
  finalRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderMuted,
  },
  finalLabel: { color: colors.text, fontSize: 16, fontWeight: "700" },
  finalValue: { color: colors.text, fontSize: 20, fontWeight: "800" },
  scannerOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "#000", zIndex: 100 },
  scannerCamera: { flex: 1 },
  scannerHud: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.65)",
    padding: 16,
    alignItems: "center",
  },
  scannerText: { color: "#fff", marginBottom: 10, fontWeight: "700" },
  closeScannerButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  closeScannerText: { color: colors.bgDark, fontWeight: "800" },
});











