import { useState, useRef, useEffect, useCallback } from "react";
import { useLayout, ALL_PANELS, type PanelDef } from "@/lib/layout-context";
import {
  ChevronUp, ChevronDown, Eye, EyeOff, RotateCcw, Grip, Settings2,
  Lock, HelpCircle, Save, Globe, BookOpen, Sun, Moon, Palette, Minus,
  Plus, Type, Bell, BellOff, Volume2, ImagePlus, Sparkles, Pencil, Download
} from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import AppGuide from "@/components/app-guide";
import { useLanguage } from "@/lib/i18n";
import { LANGUAGES } from "@/lib/i18n";
import { useVersion, ENGLISH_VERSIONS, SPANISH_VERSIONS, type SacredNameStyle } from "@/lib/version-context";
import { useTheme } from "@/lib/theme-context";
import { usePushNotifications } from "@/hooks/use-push-notifications";

const PRESET_COLORS = [
  { hex: "#9B6B52", key: "colorSepia" },
  { hex: "#2563EB", key: "colorRoyalBlue" },
  { hex: "#7C3AED", key: "colorPurple" },
  { hex: "#DC2626", key: "colorCrimson" },
  { hex: "#059669", key: "colorEmerald" },
  { hex: "#D97706", key: "colorAmber" },
  { hex: "#0891B2", key: "colorCyan" },
  { hex: "#DB2777", key: "colorPink" },
  { hex: "#4F46E5", key: "colorIndigo" },
  { hex: "#65A30D", key: "colorLime" },
  { hex: "#EA580C", key: "colorOrange" },
  { hex: "#0D9488", key: "colorTeal" },
] as const;

const TEXT_SIZES = [
  { label: "XS", value: 80 },
  { label: "S", value: 90 },
  { label: "M", value: 100 },
  { label: "L", value: 115 },
  { label: "XL", value: 130 },
];

const TEXT_SIZE_KEY = "isb-text-size";

const TTS_VOICES = [
  { id: "onyx", labelKey: "voiceOnyx", descKey: "voiceOnyxDesc" },
  { id: "echo", labelKey: "voiceEcho", descKey: "voiceEchoDesc" },
  { id: "fable", labelKey: "voiceFable", descKey: "voiceFableDesc" },
  { id: "alloy", labelKey: "voiceAlloy", descKey: "voiceAlloyDesc" },
  { id: "nova", labelKey: "voiceNova", descKey: "voiceNovaDesc" },
  { id: "shimmer", labelKey: "voiceShimmer", descKey: "voiceShimmerDesc" },
] as const;

const TTS_SPEEDS = [
  { label: "0.5x", value: 0.5 },
  { label: "0.75x", value: 0.75 },
  { label: "1x", value: 1 },
  { label: "1.25x", value: 1.25 },
  { label: "1.5x", value: 1.5 },
  { label: "2x", value: 2 },
];

const VERSION_LABELS: Record<string, string> = {
  isb: "ISB Edition",
  kjv: "KJV with Apocrypha",
  lexicon: "Lexicon (Interlinear)",
  nlt: "New Living Translation",
  niv: "New International Version",
  esv: "English Standard Version",
  gnt: "Good News Translation",
  "isb-es": "ISB Edición Española",
  rv1960: "Reina-Valera 1960",
  "nvi-es": "Nueva Versión Internacional",
  lbla: "La Biblia de las Américas",
};

function SectionHeader({ icon: Icon, title, badge }: { icon: any; title: string; badge?: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
        <Icon className="w-4 h-4 text-primary" />
      </div>
      <h2 className="font-sans text-base font-semibold text-foreground">{title}</h2>
      {badge && (
        <span className="text-[10px] font-sans font-bold uppercase tracking-wider bg-primary text-primary-foreground px-1.5 py-0.5 rounded-full">
          {badge}
        </span>
      )}
    </div>
  );
}

export default function CustomizePage() {
  const { order, hidden, moveUp, moveDown, toggleVisibility, resetLayout, isDefault } = useLayout();
  const [tab, setTab] = useState<"settings" | "guide" | "layout">("settings");
  const { user } = useAuth();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const { t, language, setLanguage } = useLanguage();
  const { version, setVersion, sacredNameStyle, setSacredNameStyle, isSpanish, customSacredNames, setCustomSacredNames } = useVersion();
  const { mode, accentColor, setMode, setAccentColor, resetTheme } = useTheme();
  const push = usePushNotifications();
  const colorInputRef = useRef<HTMLInputElement>(null);

  const [textSize, setTextSize] = useState(() => {
    try {
      const stored = localStorage.getItem(TEXT_SIZE_KEY);
      if (stored) {
        const val = parseInt(stored, 10);
        if (TEXT_SIZES.some(s => s.value === val)) return val;
      }
    } catch {}
    return 100;
  });

  const [ttsVoice, setTtsVoice] = useState(() => {
    try {
      const saved = localStorage.getItem("isb_tts_voice");
      if (saved && TTS_VOICES.some(v => v.id === saved)) return saved;
    } catch {}
    return "onyx";
  });

  const [ttsSpeed, setTtsSpeed] = useState(() => {
    try {
      const saved = localStorage.getItem("isb_tts_rate");
      if (saved) {
        const val = parseFloat(saved);
        if (!isNaN(val) && val >= 0.5 && val <= 2) return val;
      }
    } catch {}
    return 1;
  });

  const applyTextSize = useCallback((val: number) => {
    setTextSize(val);
    localStorage.setItem(TEXT_SIZE_KEY, String(val));
    document.documentElement.style.fontSize = `${val}%`;
  }, []);

  const applyTtsVoice = useCallback((v: string) => {
    setTtsVoice(v);
    localStorage.setItem("isb_tts_voice", v);
  }, []);

  const applyTtsSpeed = useCallback((s: number) => {
    setTtsSpeed(s);
    localStorage.setItem("isb_tts_rate", String(s));
  }, []);

  const saveAsDefault = async () => {
    setSaving(true);
    try {
      await apiRequest("POST", "/api/admin/default-layout", {
        order,
        hidden: Array.from(hidden),
      });
      toast({ title: t.customize.defaultSaved });
    } catch {
      toast({ title: t.customize.defaultFailed, variant: "destructive" });
    }
    setSaving(false);
  };

  const orderedPanels = order
    .map((id) => ALL_PANELS.find((p) => p.id === id))
    .filter((p): p is PanelDef => p !== undefined);

  const versionsToShow = isSpanish ? SPANISH_VERSIONS : ENGLISH_VERSIONS;
  const isDefaultColor = !accentColor;

  return (
    <div className="max-w-2xl mx-auto p-5 md:p-10 space-y-6">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mx-auto">
          <Settings2 className="w-8 h-8 text-primary" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground tracking-tight" data-testid="text-customize-title">
          {t.customize.title}
        </h1>
        <p className="font-sans text-sm text-muted-foreground max-w-md mx-auto">
          {t.customize.subtitle}
        </p>
      </div>

      <div className="flex gap-1 p-1 bg-muted/50 rounded-lg">
        <button
          data-testid="button-tab-settings"
          onClick={() => setTab("settings")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
            tab === "settings" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Settings2 className="w-4 h-4" />
          {t.customize.title}
        </button>
        <button
          data-testid="button-tab-guide"
          onClick={() => setTab("guide")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
            tab === "guide" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <HelpCircle className="w-4 h-4" />
          {t.customize.appGuide}
        </button>
        <button
          data-testid="button-tab-layout"
          onClick={() => setTab("layout")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
            tab === "layout" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Grip className="w-4 h-4" />
          {t.customize.layout}
        </button>
      </div>

      {tab === "settings" && (
        <div className="space-y-6">

          <div className="rounded-xl border border-border bg-card p-4 space-y-4">
            <SectionHeader icon={Globe} title={t.customize.general} />

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.theme.language}</p>
              <div className="flex gap-2">
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    data-testid={`button-lang-${lang.code}`}
                    onClick={() => setLanguage(lang.code)}
                    className={cn(
                      "flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors",
                      language === lang.code
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    <Globe className="h-4 w-4" />
                    {lang.nativeLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.customize.bibleVersion}</p>
              <div className="grid grid-cols-2 gap-2">
                {versionsToShow.map((v) => (
                  <button
                    key={v}
                    data-testid={`button-version-${v}`}
                    onClick={() => setVersion(v)}
                    className={cn(
                      "px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors text-left",
                      version === v
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    {VERSION_LABELS[v] || v}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.customize.sacredNames}</p>
              </div>
              <p className="text-xs text-muted-foreground">{t.customize.sacredNamesDesc}</p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  data-testid="button-name-yahawah"
                  onClick={() => setSacredNameStyle("yahawah")}
                  className={cn(
                    "py-3 px-3 rounded-lg border text-center transition-all",
                    sacredNameStyle === "yahawah"
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : "border-border hover:border-primary/40"
                  )}
                >
                  <div className="font-serif text-sm font-bold text-foreground">Yahawah</div>
                  <div className="font-serif text-xs text-muted-foreground mt-0.5">& Yahawashi</div>
                </button>
                <button
                  data-testid="button-name-yahuah"
                  onClick={() => setSacredNameStyle("yahuah")}
                  className={cn(
                    "py-3 px-3 rounded-lg border text-center transition-all",
                    sacredNameStyle === "yahuah"
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : "border-border hover:border-primary/40"
                  )}
                >
                  <div className="font-serif text-sm font-bold text-foreground">Yahuah</div>
                  <div className="font-serif text-xs text-muted-foreground mt-0.5">& Yahusha</div>
                </button>
                <button
                  data-testid="button-name-custom"
                  onClick={() => setSacredNameStyle("custom")}
                  className={cn(
                    "py-3 px-3 rounded-lg border text-center transition-all",
                    sacredNameStyle === "custom"
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : "border-border hover:border-primary/40"
                  )}
                >
                  <div className="flex items-center justify-center gap-1">
                    <Pencil className="w-3.5 h-3.5" />
                    <span className="font-serif text-sm font-bold text-foreground">{t.customize.sacredNamesCustom}</span>
                  </div>
                  <div className="font-serif text-xs text-muted-foreground mt-0.5">{t.customize.sacredNamesCustomDesc}</div>
                </button>
              </div>
              {sacredNameStyle === "custom" && (
                <div className="space-y-3 pt-2 border-t border-border/50">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">{t.customize.customGod}</label>
                      <input
                        data-testid="input-custom-god"
                        type="text"
                        value={customSacredNames.god}
                        onChange={(e) => setCustomSacredNames({ ...customSacredNames, god: e.target.value })}
                        placeholder={t.customize.customGodPlaceholder}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm font-serif placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">{t.customize.customMessiah}</label>
                      <input
                        data-testid="input-custom-messiah"
                        type="text"
                        value={customSacredNames.messiah}
                        onChange={(e) => setCustomSacredNames({ ...customSacredNames, messiah: e.target.value })}
                        placeholder={t.customize.customMessiahPlaceholder}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm font-serif placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">{t.customize.customElohim}</label>
                      <input
                        data-testid="input-custom-elohim"
                        type="text"
                        value={customSacredNames.elohim}
                        onChange={(e) => setCustomSacredNames({ ...customSacredNames, elohim: e.target.value })}
                        placeholder={t.customize.customElohimPlaceholder}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm font-serif placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-muted-foreground">{t.customize.customIsrael}</label>
                      <input
                        data-testid="input-custom-israel"
                        type="text"
                        value={customSacredNames.israel}
                        onChange={(e) => setCustomSacredNames({ ...customSacredNames, israel: e.target.value })}
                        placeholder={t.customize.customIsraelPlaceholder}
                        className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm font-serif placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>
                  <p className="text-[10px] text-muted-foreground italic">{t.customize.customApplied}</p>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 space-y-4">
            <SectionHeader icon={Palette} title={t.customize.appearance} />

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.customize.themeMode}</p>
              <div className="flex gap-2">
                <button
                  data-testid="button-settings-mode-light"
                  onClick={() => setMode("light")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors",
                    mode === "light"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  )}
                >
                  <Sun className="h-4 w-4" />
                  {t.theme.light}
                </button>
                <button
                  data-testid="button-settings-mode-dark"
                  onClick={() => setMode("dark")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors",
                    mode === "dark"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40"
                  )}
                >
                  <Moon className="h-4 w-4" />
                  {t.theme.dark}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.customize.accentColor}</p>
              <div className="grid grid-cols-6 gap-2">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    data-testid={`button-settings-color-${c.hex.replace("#", "")}`}
                    title={(t.customize as any)[c.key] || c.key}
                    onClick={() => setAccentColor(c.hex === "#9B6B52" ? null : c.hex)}
                    className={cn(
                      "w-9 h-9 rounded-full border-2 transition-transform hover:scale-110 mx-auto",
                      (c.hex === "#9B6B52" && isDefaultColor) || accentColor === c.hex
                        ? "border-foreground scale-110 ring-2 ring-foreground/20"
                        : "border-transparent"
                    )}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <label
                  data-testid="button-settings-custom-color"
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:border-primary/40 transition-colors cursor-pointer"
                >
                  <input
                    ref={colorInputRef}
                    type="color"
                    value={accentColor || "#9B6B52"}
                    onChange={(e) => setAccentColor(e.target.value)}
                    className="w-5 h-5 rounded-full border-0 p-0 cursor-pointer appearance-none bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border [&::-webkit-color-swatch]:border-border [&::-moz-color-swatch]:rounded-full [&::-moz-color-swatch]:border [&::-moz-color-swatch]:border-border"
                    data-testid="input-settings-custom-color"
                  />
                  {t.theme.customColor}
                </label>
                {!isDefaultColor && (
                  <button
                    data-testid="button-settings-reset-theme"
                    onClick={resetTheme}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent transition-colors"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.theme.resetDefault}
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.customize.textSize}</p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  disabled={TEXT_SIZES.findIndex(s => s.value === textSize) <= 0}
                  onClick={() => {
                    const idx = TEXT_SIZES.findIndex(s => s.value === textSize);
                    if (idx > 0) applyTextSize(TEXT_SIZES[idx - 1].value);
                  }}
                  data-testid="button-settings-text-decrease"
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <div className="flex-1 flex justify-center gap-1">
                  {TEXT_SIZES.map((s) => (
                    <button
                      key={s.label}
                      onClick={() => applyTextSize(s.value)}
                      data-testid={`button-settings-size-${s.label.toLowerCase()}`}
                      className={cn(
                        "text-xs font-sans px-2.5 py-1.5 rounded-md transition-colors",
                        s.value === textSize
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "text-muted-foreground hover:bg-accent"
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9"
                  disabled={TEXT_SIZES.findIndex(s => s.value === textSize) >= TEXT_SIZES.length - 1}
                  onClick={() => {
                    const idx = TEXT_SIZES.findIndex(s => s.value === textSize);
                    if (idx < TEXT_SIZES.length - 1) applyTextSize(TEXT_SIZES[idx + 1].value);
                  }}
                  data-testid="button-settings-text-increase"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 space-y-4">
            <SectionHeader icon={Volume2} title={t.customize.audio} />

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.customize.ttsVoice}</p>
              <p className="text-xs text-muted-foreground">{t.customize.ttsVoiceDesc}</p>
              <div className="grid grid-cols-3 gap-2">
                {TTS_VOICES.map((v) => (
                  <button
                    key={v.id}
                    data-testid={`button-voice-${v.id}`}
                    onClick={() => applyTtsVoice(v.id)}
                    className={cn(
                      "py-2 px-3 rounded-lg border text-center transition-all",
                      ttsVoice === v.id
                        ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                        : "border-border hover:border-primary/40"
                    )}
                  >
                    <div className="text-sm font-medium text-foreground">{(t.customize as any)[v.labelKey]}</div>
                    <div className="text-[10px] text-muted-foreground">{(t.customize as any)[v.descKey]}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.customize.ttsSpeed}</p>
              <div className="flex gap-1.5">
                {TTS_SPEEDS.map((s) => (
                  <button
                    key={s.value}
                    data-testid={`button-speed-${s.value}`}
                    onClick={() => applyTtsSpeed(s.value)}
                    className={cn(
                      "flex-1 py-2 rounded-lg border text-xs font-medium transition-all text-center",
                      ttsSpeed === s.value
                        ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/30"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 space-y-4">
            <SectionHeader icon={Bell} title={t.customize.notifications} />

            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-foreground">{t.customize.pushNotifications}</p>
                <p className="text-xs text-muted-foreground">
                  {push.state === "subscribed" && t.customize.pushEnabled}
                  {push.state === "unsubscribed" && t.customize.pushDisabled}
                  {push.state === "denied" && t.customize.pushDenied}
                  {push.state === "unsupported" && t.customize.pushUnsupported}
                  {push.state === "loading" && "..."}
                  {push.state === "prompt" && t.customize.pushDisabled}
                </p>
              </div>
              <Button
                data-testid="button-toggle-push"
                variant={push.state === "subscribed" ? "default" : "outline"}
                size="sm"
                disabled={push.state === "loading" || push.state === "unsupported" || push.state === "denied"}
                onClick={() => {
                  if (push.state === "subscribed") push.unsubscribe();
                  else push.subscribe();
                }}
                className="gap-2"
              >
                {push.state === "subscribed" ? (
                  <>
                    <BellOff className="w-4 h-4" />
                    {t.notifications.disablePush}
                  </>
                ) : (
                  <>
                    <Bell className="w-4 h-4" />
                    {t.notifications.enablePush}
                  </>
                )}
              </Button>
            </div>
            {push.error && (
              <p className="text-xs text-destructive">{push.error}</p>
            )}
            {!user && (
              <p className="text-xs text-muted-foreground italic">{t.bookmarks.signInPrompt}</p>
            )}
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
            <SectionHeader icon={Download} title="Offline Library" />
            <p className="text-sm text-muted-foreground">
              Download the maximum public Bible and study library, monitor progress, resume, update, or remove it.
            </p>
            <Button asChild className="gap-2" data-testid="link-offline-library">
              <Link href="/offline-library"><Download className="w-4 h-4" />Manage Offline Library</Link>
            </Button>
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 space-y-3">
            <SectionHeader icon={ImagePlus} title={t.customize.shareVerseImages} badge={t.customize.newFeature} />
            <p className="text-sm text-muted-foreground">
              {t.customize.shareVerseImagesDesc}
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {["jerusalem-temple", "desert-wilderness", "ancient-scroll", "lion-of-judah", "burning-bush", "red-sea"].map((id) => (
                <div key={id} className="w-20 h-15 rounded-lg overflow-hidden flex-shrink-0 border border-border">
                  <img
                    src={`/verse-backgrounds/${id}.png`}
                    alt={id}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              {t.customize.shareVerseImagesHint}
            </p>
          </div>

          <div className="text-center pt-1">
            <p className="text-xs font-sans text-muted-foreground/60">
              {t.customize.changesSaved}
            </p>
          </div>
        </div>
      )}

      {tab === "guide" && <AppGuide />}

      {tab === "layout" && (
        <>
          <div className="flex justify-center gap-2 flex-wrap">
            {!isDefault && (
              <Button
                data-testid="button-reset-layout"
                variant="outline"
                size="sm"
                onClick={resetLayout}
                className="gap-2 text-muted-foreground"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.customize.resetDefault}
              </Button>
            )}
            {user?.isAdmin && (
              <Button
                data-testid="button-save-default"
                variant="default"
                size="sm"
                onClick={saveAsDefault}
                disabled={saving}
                className="gap-2"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? t.customize.saving : t.customize.setDefaultAll}
              </Button>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-2 mb-2">
              <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                {t.customize.navPanels}
              </p>
              <p className="text-xs font-sans text-muted-foreground">
                {order.length - hidden.size} {t.customize.of} {order.length} {t.customize.visible}
              </p>
            </div>

            {orderedPanels.map((panel, idx) => {
              const isHidden = hidden.has(panel.id);
              const Icon = panel.icon;
              const isFirst = idx === 0;
              const isLast = idx === orderedPanels.length - 1;

              return (
                <div
                  key={panel.id}
                  data-testid={`panel-item-${panel.id}`}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-all",
                    isHidden
                      ? "border-border/30 bg-muted/30 opacity-60"
                      : "border-border/50 bg-card",
                    panel.fixed && "border-primary/20 bg-primary/5"
                  )}
                >
                  <div className="flex-shrink-0 text-muted-foreground/40">
                    {panel.fixed ? (
                      <Lock className="w-4 h-4 text-primary/50" />
                    ) : (
                      <Grip className="w-4 h-4" />
                    )}
                  </div>

                  <div className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0",
                    isHidden ? "bg-muted" : "bg-primary/10"
                  )}>
                    <Icon className={cn("w-4 h-4", isHidden ? "text-muted-foreground" : "text-primary")} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      "font-sans text-sm font-medium truncate",
                      isHidden ? "text-muted-foreground line-through" : "text-foreground"
                    )} data-testid={`text-panel-title-${panel.id}`}>
                      {(t.panelTitles as any)[panel.id] || panel.title}
                    </p>
                    {panel.fixed && (
                      <p className="text-[10px] font-sans text-primary/60">{t.customize.alwaysVisible}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!panel.fixed && (
                      <>
                        <Button
                          data-testid={`button-move-up-${panel.id}`}
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          onClick={() => moveUp(panel.id)}
                          disabled={isFirst || orderedPanels[idx - 1]?.fixed}
                        >
                          <ChevronUp className="w-4 h-4" />
                        </Button>
                        <Button
                          data-testid={`button-move-down-${panel.id}`}
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          onClick={() => moveDown(panel.id)}
                          disabled={isLast || orderedPanels[idx + 1]?.fixed}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </Button>
                        <Button
                          data-testid={`button-toggle-${panel.id}`}
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-7 w-7",
                            isHidden ? "text-muted-foreground hover:text-foreground" : "text-primary hover:text-primary/80"
                          )}
                          onClick={() => toggleVisibility(panel.id)}
                        >
                          {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-2">
            <p className="text-xs font-sans text-muted-foreground/60">
              {t.customize.changesSaved}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
