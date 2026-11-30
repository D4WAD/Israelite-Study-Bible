import { createHash } from "node:crypto";
import { z } from "zod";

export const nativeDeviceSecret = z.string().regex(/^[a-f0-9]{64}$/);
export const nativeRegistration = z.object({
  deviceSecret: nativeDeviceSecret,
  token: z.string().regex(/^(?:ExpoPushToken|ExponentPushToken)\[[A-Za-z0-9_-]{10,200}\]$/),
  locale: z.enum(["en", "es"]).default("en"),
}).strict();
export const nativeForget = z.object({ deviceSecret: nativeDeviceSecret }).strict();
export const nativeUnlink = nativeForget.extend({ ownerScope: z.string().regex(/^[a-f0-9]{64}$/) }).strict();
export const installationHash = (secret: string) => createHash("sha256").update(secret).digest("hex");
export const nativeOwnerScope = (id: string, generation: string) => createHash("sha256").update(`${id}:${generation}`).digest("hex");
export function safeNativeNotification(payload: { url?: string; tag?: string; title?: string; body?: string }, locale: string, scope: string) {
  const study = /^\/study-plan(?:[?#]|$)/.test(payload.url ?? "");
  const route = study ? "/study-plan" : /^\/feasts(?:[?#]|$)/.test(payload.url ?? "") ? "/feasts" : payload.url === "/" ? "/" : "/notifications";
  const publicVerse = payload.tag === "isb-votd" && route === "/";
  // Push servers/lock screens never receive private messages, names or files.
  return {
    title: publicVerse ? payload.title ?? "Israelite Study Bible" : "Israelite Study Bible",
    body: publicVerse ? payload.body ?? "" : locale === "es"
      ? (study ? "Es hora de tu estudio bíblico." : "Abre la aplicación para ver tu notificación.")
      : (study ? "It is time for your Bible study." : "Open the app to view your notification."),
    sound: "default" as const,
    data: { ownerScope: scope, route },
  };
}
