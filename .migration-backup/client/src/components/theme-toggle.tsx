import { Moon, Sun, Palette, RotateCcw, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTheme } from "@/lib/theme-context";
import { useLanguage } from "@/lib/i18n";
import { LANGUAGES } from "@/lib/i18n";
import { useRef, useState } from "react";

const PRESET_COLORS = [
  { hex: "#9B6B52", label: "Sepia (Default)" },
  { hex: "#2563EB", label: "Royal Blue" },
  { hex: "#7C3AED", label: "Purple" },
  { hex: "#DC2626", label: "Crimson" },
  { hex: "#059669", label: "Emerald" },
  { hex: "#D97706", label: "Amber" },
  { hex: "#0891B2", label: "Cyan" },
  { hex: "#DB2777", label: "Pink" },
  { hex: "#4F46E5", label: "Indigo" },
  { hex: "#65A30D", label: "Lime" },
  { hex: "#EA580C", label: "Orange" },
  { hex: "#0D9488", label: "Teal" },
];

export function ThemeToggle() {
  const { mode, accentColor, setMode, setAccentColor, resetTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const colorInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);

  const isDefault = !accentColor;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          data-testid="button-theme-settings"
          variant="ghost"
          size="icon"
          className="text-foreground hover:bg-accent/50"
          title="Theme settings"
        >
          <Palette className="h-5 w-5 transition-all" />
          <span className="sr-only">Theme settings</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-72 p-4 space-y-4"
        align="end"
        sideOffset={8}
      >
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.theme.mode}</p>
          <div className="flex gap-2">
            <button
              data-testid="button-mode-light"
              onClick={() => setMode("light")}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                mode === "light"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40"
              }`}
            >
              <Sun className="h-4 w-4" />
              {t.theme.light}
            </button>
            <button
              data-testid="button-mode-dark"
              onClick={() => setMode("dark")}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                mode === "dark"
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:border-primary/40"
              }`}
            >
              <Moon className="h-4 w-4" />
              {t.theme.dark}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.theme.language}</p>
          <div className="flex gap-2">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                data-testid={`button-lang-${lang.code}`}
                onClick={() => setLanguage(lang.code)}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-sm font-medium transition-colors ${
                  language === lang.code
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40"
                }`}
              >
                <Globe className="h-4 w-4" />
                {lang.nativeLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.theme.accentColor}</p>
          <div className="grid grid-cols-6 gap-2">
            {PRESET_COLORS.map((c) => (
              <button
                key={c.hex}
                data-testid={`button-color-${c.hex.replace("#", "")}`}
                title={c.label}
                onClick={() => setAccentColor(c.hex === "#9B6B52" ? null : c.hex)}
                className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                  (c.hex === "#9B6B52" && isDefault) || accentColor === c.hex
                    ? "border-foreground scale-110 ring-2 ring-foreground/20"
                    : "border-transparent"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <button
              data-testid="button-custom-color"
              onClick={() => colorInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:border-primary/40 transition-colors"
            >
              <div
                className="w-4 h-4 rounded-full border border-border"
                style={{ backgroundColor: accentColor || "#9B6B52" }}
              />
              {t.theme.customColor}
            </button>
            <input
              ref={colorInputRef}
              type="color"
              value={accentColor || "#9B6B52"}
              onChange={(e) => setAccentColor(e.target.value)}
              className="sr-only"
              data-testid="input-custom-color"
            />
          </div>
        </div>

        {!isDefault && (
          <button
            data-testid="button-reset-theme"
            onClick={resetTheme}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.theme.resetDefault}
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
