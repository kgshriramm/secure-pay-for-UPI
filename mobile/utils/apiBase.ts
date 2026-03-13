import Constants from "expo-constants";

const detectedHost = (Constants.expoConfig?.hostUri || Constants.expoGoConfig?.debuggerHost || "").split(":")[0];

export const DEFAULT_API_BASE = detectedHost ? `http://${detectedHost}:8000` : "http://10.0.2.2:8000";
