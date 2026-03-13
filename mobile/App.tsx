import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ArrowLeftRight, Briefcase, Home, PhoneCall, ScanLine, Shield } from "lucide-react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { HomeScreen } from "./screens/HomeScreen";
import { TransactionScreen } from "./screens/TransactionScreen";
import { ProfileScreen } from "./screens/ProfileScreen";
import { EditProfileScreen } from "./screens/EditProfileScreen";
import { LinkedAccountsScreen } from "./screens/LinkedAccountsScreen";
import { SupportScreen } from "./screens/SupportScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { ChangePinScreen } from "./screens/ChangePinScreen";
import { LanguageScreen } from "./screens/LanguageScreen";
import { SecureScreen } from "./screens/SecureScreen";
import { BusinessScreen } from "./screens/BusinessScreen";
import { BusinessUploadScreen } from "./screens/BusinessUploadScreen";
import { BusinessAgentScreen } from "./screens/BusinessAgentScreen";
import { LoginScreen } from "./screens/LoginScreen";
import { SignUpScreen, type AuthUser } from "./screens/SignUpScreen";
import { NotificationScreen } from "./screens/NotificationScreen";
import { DEFAULT_API_BASE } from "./utils/apiBase";

type AppView = "home" | "transactions" | "business" | "security" | "profile" | "notifications";
type ProfileRoute = "profile" | "edit" | "linked" | "support" | "settings" | "changePin" | "language";
type BusinessRoute = "dashboard" | "upload" | "agent";
type AuthMode = "login" | "signup";

type AuthSessionState = {
  access_token: string;
  token_type: string;
  user: AuthUser;
};

type ProfileState = {
  fullName: string;
  phoneNumber: string;
};

export default function App() {
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [authSession, setAuthSession] = useState<AuthSessionState | null>(null);
  const [authApiBase, setAuthApiBase] = useState(DEFAULT_API_BASE);
  const [profileState, setProfileState] = useState<ProfileState>({ fullName: "", phoneNumber: "" });
  const [isDarkMode, setIsDarkMode] = useState(true);

  const [view, setView] = useState<AppView>("home");
  const [profileRoute, setProfileRoute] = useState<ProfileRoute>("profile");
  const [businessRoute, setBusinessRoute] = useState<BusinessRoute>("dashboard");
  const [scannerSignal, setScannerSignal] = useState(0);

  const [incomingCallVisible, setIncomingCallVisible] = useState(false);
  const [callActive, setCallActive] = useState(false);

  const themeBg = isDarkMode ? "#0B0B10" : "#EEF2F7";
  const navBg = isDarkMode ? "#111827" : "#DCE3EE";
  const navInactive = isDarkMode ? "#98A2B3" : "#4F5B6E";
  const callBannerBg = isDarkMode ? "#1B2130" : "#F2F5FA";
  const callBannerBorder = isDarkMode ? "#2A3444" : "#C8D3E2";
  const callTitleColor = isDarkMode ? "#F5F7FA" : "#122033";
  const callSubColor = isDarkMode ? "#9AA4B2" : "#51627C";

  const onAuthenticated = (session: AuthSessionState, base: string) => {
    setAuthSession(session);
    setAuthApiBase(base);
    setProfileState({ fullName: session.user.full_name, phoneNumber: session.user.phone_number });
    setView("home");
  };

  const onSignOut = async () => {
    const token = authSession?.access_token;
    if (token) {
      try {
        await fetch(`${authApiBase}/api/v1/auth/logout`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ access_token: token }),
        });
      } catch {
        // Continue local logout even if API call fails.
      }
    }

    setIncomingCallVisible(false);
    setCallActive(false);
    setProfileRoute("profile");
    setBusinessRoute("dashboard");
    setView("home");
    setAuthSession(null);
    setAuthMode("login");
  };

  if (!authSession) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={[styles.safe, { backgroundColor: themeBg }]}>
          {authMode === "login" ? (
            <LoginScreen onSwitchToSignup={() => setAuthMode("signup")} onAuthenticated={onAuthenticated} />
          ) : (
            <SignUpScreen onSwitchToLogin={() => setAuthMode("login")} onAuthenticated={onAuthenticated} />
          )}
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  const openScannerTab = () => {
    setView("transactions");
    setScannerSignal((prev) => prev + 1);
  };

  const openProfile = () => {
    setProfileRoute("profile");
    setView("profile");
  };

  const openBusiness = () => {
    setBusinessRoute("dashboard");
    setView("business");
  };

  const triggerIncomingCall = () => {
    if (callActive) return;
    setIncomingCallVisible(true);
  };

  const answerIncomingCall = () => {
    setIncomingCallVisible(false);
    setCallActive(true);
  };

  const declineIncomingCall = () => {
    setIncomingCallVisible(false);
  };

  const endActiveCall = () => {
    setCallActive(false);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.safe, { backgroundColor: themeBg }]}>
        <View style={styles.content}>
          {(incomingCallVisible || callActive) && (
            <View style={[styles.callBanner, { backgroundColor: callBannerBg, borderColor: callBannerBorder }]}>
              <View style={styles.callMeta}>
                <PhoneCall size={16} color={callTitleColor} />
                <Text style={[styles.callTitle, { color: callTitleColor }]}>{incomingCallVisible ? "Incoming scam call" : "Call in progress"}</Text>
              </View>
              <Text style={[styles.callSub, { color: callSubColor }]}>+91 98XXXXXX12</Text>
              <View style={styles.callActions}>
                {incomingCallVisible ? (
                  <>
                    <Pressable style={[styles.callBtn, styles.callDecline]} onPress={declineIncomingCall}>
                      <Text style={styles.callBtnText}>Decline</Text>
                    </Pressable>
                    <Pressable style={[styles.callBtn, styles.callAnswer]} onPress={answerIncomingCall}>
                      <Text style={[styles.callBtnText, styles.callAnswerText]}>Answer</Text>
                    </Pressable>
                  </>
                ) : (
                  <Pressable style={[styles.callBtn, styles.callDecline]} onPress={endActiveCall}>
                    <Text style={styles.callBtnText}>End Call</Text>
                  </Pressable>
                )}
              </View>
            </View>
          )}

          {view === "home" && (
            <HomeScreen
              userName={profileState.fullName}
              onTransferPress={openScannerTab}
              onAddMoneyPress={() => setView("transactions")}
              onBalancePress={openBusiness}
              onBankCardPress={() => setView("transactions")}
              onMorePress={() => {
                setProfileRoute("profile");
                setView("profile");
              }}
              onBellPress={() => setView("notifications")}
              navigation={{
                navigate: (screen: string) => {
                  if (screen === "ProfileTab") {
                    openProfile();
                    return;
                  }
                  console.log("navigate", screen);
                },
              }}
            />
          )}

          {view === "notifications" && <NotificationScreen onBack={() => setView("home")} />}

          {view === "transactions" && (
            <TransactionScreen
              autoOpenScannerSignal={scannerSignal}
              forcedCallActive={callActive}
              onTriggerIncomingCall={triggerIncomingCall}
              onEndCall={endActiveCall}
            />
          )}

          {view === "business" && businessRoute === "dashboard" && (
            <BusinessScreen onUploadInvoice={() => setBusinessRoute("upload")} onAskAgent={() => setBusinessRoute("agent")} />
          )}
          {view === "business" && businessRoute === "upload" && <BusinessUploadScreen onBack={() => setBusinessRoute("dashboard")} />}
          {view === "business" && businessRoute === "agent" && <BusinessAgentScreen onBack={() => setBusinessRoute("dashboard")} />}

          {view === "profile" && profileRoute === "profile" && (
            <ProfileScreen
              onBack={() => setView("home")}
              onEditProfile={() => setProfileRoute("edit")}
              onLinkedAccounts={() => setProfileRoute("linked")}
              onSupport={() => setProfileRoute("support")}
              onSettings={() => setProfileRoute("settings")}
              onSignOut={onSignOut}
              userName={profileState.fullName}
              userPhone={profileState.phoneNumber}
            />
          )}
          {view === "profile" && profileRoute === "edit" && (
            <EditProfileScreen
              initialName={profileState.fullName}
              initialPhone={profileState.phoneNumber}
              onSave={({ fullName, phoneNumber }) => setProfileState({ fullName, phoneNumber })}
              onBack={() => setProfileRoute("profile")}
            />
          )}
          {view === "profile" && profileRoute === "linked" && <LinkedAccountsScreen onBack={() => setProfileRoute("profile")} />}
          {view === "profile" && profileRoute === "support" && <SupportScreen onBack={() => setProfileRoute("profile")} />}
          {view === "profile" && profileRoute === "settings" && (
            <SettingsScreen
              onBack={() => setProfileRoute("profile")}
              onChangePin={() => setProfileRoute("changePin")}
              onLanguage={() => setProfileRoute("language")}
              darkMode={isDarkMode}
              onToggleDarkMode={setIsDarkMode}
            />
          )}
          {view === "profile" && profileRoute === "changePin" && <ChangePinScreen onBack={() => setProfileRoute("settings")} />}
          {view === "profile" && profileRoute === "language" && <LanguageScreen onBack={() => setProfileRoute("settings")} />}

          {view === "security" && (
            <SecureScreen
              callActive={callActive}
              onTriggerIncomingCall={triggerIncomingCall}
              onEndCall={endActiveCall}
            />
          )}
        </View>

        {view !== "profile" && (
          <View style={[styles.navWrap, { backgroundColor: navBg }]}>
            <Pressable style={styles.navItem} onPress={() => setView("home")}>
              <Home size={20} color={view === "home" ? "#7CF29A" : navInactive} />
            </Pressable>

            <Pressable style={styles.navItem} onPress={() => setView("transactions")}>
              <ArrowLeftRight size={20} color={view === "transactions" ? "#7CF29A" : navInactive} />
            </Pressable>

            <Pressable style={styles.centerBtn} onPress={openScannerTab}>
              <ScanLine size={22} color="#0B0B10" />
            </Pressable>

            <Pressable style={styles.navItem} onPress={openBusiness}>
              <Briefcase size={20} color={view === "business" ? "#7CF29A" : navInactive} />
            </Pressable>

            <Pressable style={styles.navItem} onPress={() => setView("security")}>
              <Shield size={20} color={view === "security" ? "#7CF29A" : navInactive} />
            </Pressable>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flex: 1 },
  callBanner: {
    marginHorizontal: 14,
    marginTop: 8,
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    zIndex: 5,
  },
  callMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  callTitle: { fontWeight: "700" },
  callSub: { marginTop: 4 },
  callActions: { flexDirection: "row", gap: 8, marginTop: 10 },
  callBtn: { flex: 1, alignItems: "center", paddingVertical: 10, borderRadius: 10 },
  callDecline: { backgroundColor: "#3A1E28" },
  callAnswer: { backgroundColor: "#7CF29A" },
  callBtnText: { color: "#F5F7FA", fontWeight: "700" },
  callAnswerText: { color: "#0B0B10" },
  navWrap: {
    height: 72,
    marginHorizontal: 14,
    marginBottom: 10,
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    position: "relative",
  },
  navItem: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  centerBtn: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#F3BE57",
    justifyContent: "center",
    alignItems: "center",
    marginTop: -24,
    borderWidth: 5,
    borderColor: "#0B0B10",
  },
});
