import { createContext, useContext } from "react";
import en, { type TranslationKeys } from "./en";
import es from "./es";

export type Language = "en" | "es";

export const LANGUAGES: { code: Language; label: string; nativeLabel: string }[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "es", label: "Spanish", nativeLabel: "Español" },
];

const translations: Record<Language, TranslationKeys> = { en, es };

export function getTranslations(lang: Language): TranslationKeys {
  return translations[lang] || en;
}

export interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationKeys;
}

export const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  t: en,
});

export function useLanguage() {
  return useContext(LanguageContext);
}

const STORAGE_KEY = "isb_language";

export function loadLanguage(): Language {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw && (raw === "en" || raw === "es")) return raw;
  } catch {}
  return "en";
}

export function saveLanguage(lang: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {}
}
