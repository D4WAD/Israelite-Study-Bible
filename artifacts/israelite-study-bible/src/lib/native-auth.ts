import { Capacitor } from "@capacitor/core";

// The retired wrapper remains as a reference. It no longer injects legacy
// bearer credentials into the website; all web auth uses Clerk cookies.
export const isNativeIOS = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";
export async function startSignIn() {
  window.location.assign(`${import.meta.env.BASE_URL.replace(/\/$/, "")}/sign-in`);
}
export async function clearNativeSession() {
  if (!isNativeIOS()) return;
  const { SecureStorage } = await import("@aparajita/capacitor-secure-storage");
  await SecureStorage.setKeyPrefix("isb-native_");
  await Promise.all([SecureStorage.remove("session"), SecureStorage.remove("signin")]);
}
export async function initializeNative() {
  if (isNativeIOS()) await clearNativeSession();
}
