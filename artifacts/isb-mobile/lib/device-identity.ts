import * as SecureStore from "expo-secure-store";
import * as Crypto from "expo-crypto";
import { Platform } from "react-native";

const DEVICE = "isb.native.installation";
let identity: Promise<string> | undefined;
export function installationSecret(): Promise<string> {
  if (Platform.OS === "web") throw new Error("Native device identity is unavailable on the web.");
  return identity ??= (async () => {
    const saved = await SecureStore.getItemAsync(DEVICE);
    if (saved && /^[a-f0-9]{64}$/.test(saved)) return saved;
    const secret = Array.from(await Crypto.getRandomBytesAsync(32), value => value.toString(16).padStart(2, "0")).join("");
    await SecureStore.setItemAsync(DEVICE, secret, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
    return secret;
  })().catch(error => { identity = undefined; throw error; });
}
