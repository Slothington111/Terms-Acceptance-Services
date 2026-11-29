// @ts-ignore
import { firebaseConfig } from "../firebase-config.js";
import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode } from "firebase/ai";

(self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;

const app = initializeApp(firebaseConfig);

initializeAppCheck(app, {
  provider: new ReCaptchaV3Provider("placeholder"),
  isTokenAutoRefreshEnabled: true,
});

const ai = getAI(app, { backend: new GoogleAIBackend() });

export const localFirst = getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE });
export const cloudOnly = getGenerativeModel(ai, { mode: InferenceMode.ONLY_IN_CLOUD });
