import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import {
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight, BookOpen, CalendarDays,
  Search, Moon, Settings2, Plus, Trash2, Camera, Upload, Bell, X, List, Calendar, Pencil, Check,
  MapPin, Sunset, Loader2, ShieldCheck
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/i18n";
import { useSacredNames } from "@/hooks/use-sacred-names";
import { FEASTS, getLocalizedFeasts, type Feast, type LocalizedFeast } from "@/lib/feasts-data";
import { EditModeToggle } from "@/components/edit-mode-toggle";
import { EditableText } from "@/components/editable-text";
import { ScriptureLink } from "@/components/scripture-link";
import {
  type MoonType, type SabbathType, type FeastDate, type CalendarSettings,
  getAllFeastsForMonth, getUpcomingFeasts, getWeeklySabbaths,
  getHebrewMonths, getLeviticalFeasts, getLunarSabbaths,
  loadCalendarSettings, saveCalendarSettings,
  getMoonTypeLabel, getSabbathTypeLabel,
} from "@/lib/hebrew-calendar";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "@/hooks/use-location";
import { getSunsetTime, formatSunsetTime } from "@/lib/sunset-calculator";

const FEAST_NAME_ES: Record<string, string> = {
  "Passover": "Pascua",
  "Unleavened Bread": "Panes sin Levadura",
  "Unleavened Bread (begins)": "Panes sin Levadura (comienza)",
  "Unleavened Bread (ends)": "Panes sin Levadura (termina)",
  "Firstfruits": "Primicias",
  "Feast of Weeks / Pentecost": "Fiesta de las Semanas / Pentecostés",
  "Feast of Trumpets": "Fiesta de las Trompetas",
  "Day of Atonement": "Día de la Expiación",
  "Tabernacles": "Tabernáculos",
  "Tabernacles (begins)": "Tabernáculos (comienza)",
  "Tabernacles (ends)": "Tabernáculos (termina)",
  "The Last Great Day": "El Último Gran Día",
  "Dedication": "Dedicación",
  "Dedication (begins)": "Dedicación (comienza)",
  "Dedication (ends)": "Dedicación (termina)",
  "Day of Nicanor": "Día de Nicanor",
  "Purim (Day 1)": "Purim (Día 1)",
  "Purim (Day 2)": "Purim (Día 2)",
  "Day of Simon": "Día de Simón",
  "Sabbath": "Shabat",
  "Weekly Sabbath": "Shabat Semanal",
};

const FEAST_DESC_ES: Record<string, string> = {
  "The Lamb is slain at twilight": "El cordero es sacrificado al atardecer",
  "Holy convocation — no servile work": "Santa convocación — no hacer trabajo servil",
  "Eat unleavened bread": "Comer pan sin levadura",
  "Wave sheaf offering — the day after the Sabbath": "Ofrenda de la gavilla mecida — el día después del Shabat",
  "50 days after Firstfruits — holy convocation": "50 días después de Primicias — santa convocación",
  "Blowing of the shofar — holy convocation": "Toque del shofar — santa convocación",
  "Afflict your souls — the most solemn day": "Afligid vuestras almas — el día más solemne",
  "Holy convocation — dwell in booths": "Santa convocación — habitar en cabañas",
  "Dwell in booths": "Habitar en cabañas",
  "Solemn assembly — holy convocation": "Asamblea solemne — santa convocación",
  "Feast of Lights — Temple rededication": "Fiesta de las Luces — rededicación del Templo",
  "Victory of Judas Maccabeus": "Victoria de Judas Macabeo",
  "Deliverance through Queen Esther": "Liberación a través de la Reina Ester",
  "Cleansing of the citadel": "Limpieza de la ciudadela",
  "The seventh-day rest — sunset Friday to sunset Saturday": "El descanso del séptimo día — puesta del sol del viernes a puesta del sol del sábado",
};

function translateFeastName(name: string, language: string): string {
  if (language !== "es") return name;
  if (FEAST_NAME_ES[name]) return FEAST_NAME_ES[name];
  const newMoonMatch = name.match(/^New Moon \(Month (\d+)\)$/);
  if (newMoonMatch) return `Luna Nueva (Mes ${newMoonMatch[1]})`;
  const lunarSabbathMatch = name.match(/^Lunar Sabbath/);
  if (lunarSabbathMatch) return name.replace("Lunar Sabbath", "Shabat Lunar");
  return name;
}

function translateFeastDesc(desc: string, language: string): string {
  if (language !== "es") return desc;
  if (FEAST_DESC_ES[desc]) return FEAST_DESC_ES[desc];
  const beginMatch = desc.match(/^Beginning of (.+)$/);
  if (beginMatch) return `Comienzo de ${beginMatch[1]}`;
  const lunarMatch = desc.match(/^Lunar Sabbath — (.+), Day (\d+)$/);
  if (lunarMatch) return `Shabat Lunar — ${lunarMatch[1]}, Día ${lunarMatch[2]}`;
  return desc;
}

const FEAST_NAME_MAP: Record<string, string> = {
  "passover": "passover",
  "pesach": "passover",
  "unleavened bread": "unleavened-bread",
  "feast of unleavened bread": "unleavened-bread",
  "chag hamatzot": "unleavened-bread",
  "firstfruits": "firstfruits",
  "yom habikkurim": "firstfruits",
  "pentecost": "pentecost",
  "feast of weeks": "pentecost",
  "shavuot": "pentecost",
  "trumpets": "trumpets",
  "feast of trumpets": "trumpets",
  "yom teruah": "trumpets",
  "atonement": "atonement",
  "day of atonement": "atonement",
  "yom kippur": "atonement",
  "tabernacles": "tabernacles",
  "feast of tabernacles": "tabernacles",
  "sukkot": "tabernacles",
  "last great day": "last-great-day",
  "the last great day": "last-great-day",
  "shemini atzeret": "last-great-day",
  "dedication": "feast-of-dedication",
  "feast of dedication": "feast-of-dedication",
  "chanukah": "feast-of-dedication",
  "hanukkah": "feast-of-dedication",
};

function matchCustomToLevitical(customName: string): string | null {
  const normalized = customName.toLowerCase().trim();
  if (FEAST_NAME_MAP[normalized]) return FEAST_NAME_MAP[normalized];
  for (const [key, feastId] of Object.entries(FEAST_NAME_MAP)) {
    if (normalized.includes(key) || key.includes(normalized)) return feastId;
  }
  return null;
}

function applyCustomFeastOverrides(feasts: FeastDate[], customFeasts: any[]): FeastDate[] {
  const overrides = new Map<string, Date>();
  const unmatched: any[] = [];

  for (const cf of customFeasts) {
    const matchedId = matchCustomToLevitical(cf.name);
    if (matchedId) {
      overrides.set(matchedId, new Date(cf.date + "T00:00:00"));
    } else {
      unmatched.push(cf);
    }
  }

  const result: FeastDate[] = [];
  const replacedIds = new Set<string>();

  for (const f of feasts) {
    const override = overrides.get(f.feastId);
    if (override) {
      if (!replacedIds.has(f.feastId)) {
        replacedIds.add(f.feastId);
        result.push({ ...f, gregorianDate: override });
      }
    } else {
      result.push(f);
    }
  }

  for (const cf of unmatched) {
    const startDate = new Date(cf.date + "T00:00:00");
    if (cf.endDate) {
      const endDate = new Date(cf.endDate + "T00:00:00");
      const current = new Date(startDate);
      while (current <= endDate) {
        result.push({
          feastId: `custom-${cf.id}`,
          name: cf.name,
          hebrewName: cf.hebrewName || "",
          type: "custom" as const,
          gregorianDate: new Date(current),
          hebrewMonth: 0,
          hebrewDay: 0,
          description: cf.description || "",
        });
        current.setDate(current.getDate() + 1);
      }
    } else {
      result.push({
        feastId: `custom-${cf.id}`,
        name: cf.name,
        hebrewName: cf.hebrewName || "",
        type: "custom" as const,
        gregorianDate: startDate,
        hebrewMonth: 0,
        hebrewDay: 0,
        description: cf.description || "",
      });
    }
  }

  return result;
}

function TypeBadge({ type }: { type: Feast["type"] | "custom" }) {
  const { t } = useLanguage();
  const styles: Record<string, string> = {
    sabbath: "bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30",
    spring: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
    fall: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
    other: "bg-sky-500/15 text-sky-700 dark:text-sky-400 border-sky-500/30",
    custom: "bg-pink-500/15 text-pink-700 dark:text-pink-400 border-pink-500/30",
  };
  const labels: Record<string, string> = {
    sabbath: t.feasts.typeSabbath, spring: t.feasts.typeSpring, fall: t.feasts.typeFall,
    other: t.feasts.typeOther, custom: t.feasts.typeCustom,
  };

  return (
    <Badge
      variant="outline"
      data-testid={`feast-type-${type}`}
      className={cn("text-[10px] font-sans font-bold uppercase tracking-wider", styles[type] || styles.other)}
    >
      {labels[type] || t.feasts.other}
    </Badge>
  );
}

function FeastCard({ feast, index, calculatedDate, userLocation }: { feast: LocalizedFeast; index: number; calculatedDate?: { date: Date; endDate?: Date }; userLocation?: { lat: number; lng: number } | null }) {
  const { t, language } = useLanguage();
  const locale = language === "es" ? "es-ES" : "en-US";
  const [expanded, setExpanded] = useState(false);

  const sundownTimes = useMemo(() => {
    if (!userLocation || !calculatedDate) return null;
    const eveDate = new Date(calculatedDate.date);
    eveDate.setDate(eveDate.getDate() - 1);
    const begins = getSunsetTime(userLocation.lat, userLocation.lng, eveDate);
    const endDay = calculatedDate.endDate || calculatedDate.date;
    const ends = getSunsetTime(userLocation.lat, userLocation.lng, endDay);
    return { begins, ends };
  }, [userLocation, calculatedDate]);

  const typeColors: Record<string, string> = {
    sabbath: "border-l-violet-500",
    spring: "border-l-emerald-500",
    fall: "border-l-amber-500",
    other: "border-l-sky-500",
  };

  const iconColors: Record<string, string> = {
    sabbath: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
    spring: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    fall: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    other: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  };

  return (
    <div
      data-testid={`feast-card-${index}`}
      className={cn(
        "bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 transition-all hover:shadow-md",
        typeColors[feast.type]
      )}
    >
      <button
        data-testid={`feast-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 sm:gap-4"
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className={cn("w-9 h-9 rounded-full flex items-center justify-center", iconColors[feast.type])}>
            <CalendarDays className="w-4 h-4" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif text-lg font-bold text-foreground leading-tight">
              <EditableText pageId="feasts" sectionId={`feast-${feast.id}-name`} defaultValue={feast.name} />
            </h3>
            <TypeBadge type={feast.type} />
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">
            <span className="italic">{feast.hebrewName}</span>
            <span className="text-border">|</span>
            <span>{feast.date}</span>
          </div>
          {calculatedDate && (
            <div className="text-xs font-sans text-primary/80 mt-0.5" data-testid={`feast-gregorian-date-${index}`}>
              {calculatedDate.endDate
                ? `${calculatedDate.date.toLocaleDateString(locale, { month: "long", day: "numeric" })} – ${calculatedDate.endDate.toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric" })}`
                : calculatedDate.date.toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric" })}
            </div>
          )}
          {sundownTimes && (sundownTimes.begins || sundownTimes.ends) && (
            <div className="flex items-center gap-1.5 mt-1 flex-wrap" data-testid={`feast-sundown-${index}`}>
              <Sunset className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
              <span className="text-xs font-sans text-amber-600 dark:text-amber-400">
                {sundownTimes.begins && (
                  <>{t.feasts.feastBeginsAtSundown} {formatSunsetTime(sundownTimes.begins, locale)}</>
                )}
                {sundownTimes.begins && sundownTimes.ends && (
                  <span className="mx-1.5 text-amber-500/50">|</span>
                )}
                {sundownTimes.ends && (
                  <>{t.feasts.feastEndsAtSundown} {formatSunsetTime(sundownTimes.ends, locale)}</>
                )}
              </span>
            </div>
          )}
        </div>

        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          <p className="font-sans text-sm text-foreground/80 leading-relaxed">
            <EditableText pageId="feasts" sectionId={`feast-${feast.id}-description`} defaultValue={feast.description} multiline />
          </p>

          <div className="flex items-center gap-2 text-xs font-sans text-muted-foreground">
            <CalendarDays className="w-3.5 h-3.5" />
            <span><strong>{t.feasts.duration}</strong> {feast.duration}</span>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                {t.feasts.observance}
              </span>
            </div>
            <ul className="space-y-1.5 pl-4">
              {feast.observance.map((item, i) => (
                <li key={i} className="font-sans text-sm text-foreground/75 leading-relaxed list-disc">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {feast.prophetic && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                  {t.feasts.prophetic}
                </span>
              </div>
              <p className="font-sans text-sm text-foreground/70 italic border-l-2 border-primary/30 pl-3">
                <EditableText pageId="feasts" sectionId={`feast-${feast.id}-prophetic`} defaultValue={feast.prophetic} multiline />
              </p>
            </div>
          )}

          {feast.notes && (
            <p className="font-sans text-sm text-foreground/60 italic border-l-2 border-muted-foreground/20 pl-3">
              {feast.notes}
            </p>
          )}

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                {t.feasts.scriptures}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {feast.scriptures.map((ref) => (
                <ScriptureLink key={ref} reference={ref} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function UpcomingFeastsBanner({ settings, customFeasts = [], userId }: { settings: CalendarSettings; customFeasts?: any[]; userId?: string }) {
  const { t, language } = useLanguage();
  const locale = language === "es" ? "es-ES" : "en-US";
  const locationHook = useLocation();
  const upcoming = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() + 7);

    const base = getUpcomingFeasts(settings, 7);
    const hasOverrides = customFeasts.some((cf: any) => matchCustomToLevitical(cf.name) !== null);

    let allFeastsOverridden: FeastDate[];
    if (hasOverrides) {
      const allFeasts = getLeviticalFeasts(now.getFullYear(), settings.moonType);
      allFeastsOverridden = applyCustomFeastOverrides(allFeasts, customFeasts);
      if (settings.sabbathType === "lunar") {
        allFeastsOverridden.push(...getLunarSabbaths(now.getFullYear(), settings.moonType));
      }
      const sabbathEntries = base.filter(f => f.type === "sabbath");
      allFeastsOverridden.push(...sabbathEntries);
    } else {
      allFeastsOverridden = applyCustomFeastOverrides(base, customFeasts);
    }

    return allFeastsOverridden
      .filter(f => f.gregorianDate >= today && f.gregorianDate <= endDate)
      .sort((a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime());
  }, [settings, customFeasts]);

  const { toast } = useToast();
  const notifyMutation = useMutation({
    mutationFn: async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const feastData = upcoming.slice(0, 10).map(f => {
        const feastDay = new Date(f.gregorianDate);
        feastDay.setHours(0, 0, 0, 0);
        const diffDays = Math.round((feastDay.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        const timeLabel = diffDays === 0 ? t.feasts.todayLower : diffDays === 1 ? t.feasts.tomorrowLower : t.feasts.inDaysLower.replace("{n}", String(diffDays));
        return {
          name: f.name,
          hebrewName: f.hebrewName,
          date: f.gregorianDate.toLocaleDateString(locale, { month: "long", day: "numeric", year: "numeric" }),
          description: f.description,
          timeLabel,
        };
      });
      await apiRequest("POST", "/api/feast-notifications", { feasts: feastData });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({ title: "Feast reminders sent to your notifications" });
    },
    onError: () => {
      toast({ title: "Sign in to receive notifications", variant: "destructive" });
    },
  });

  if (upcoming.length === 0) return null;

  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);

  return (
    <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4 mb-6" data-testid="upcoming-feasts-banner">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <h3 className="font-sans font-bold text-sm text-amber-700 dark:text-amber-400 uppercase tracking-wider">
            {t.feasts.upcomingFeasts}
          </h3>
        </div>
        {userId && (
          <Button
            variant="ghost"
            size="sm"
            className="font-sans text-xs gap-1 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20"
            onClick={() => notifyMutation.mutate()}
            disabled={notifyMutation.isPending}
            data-testid="button-send-feast-notifications"
          >
            <Bell className="w-3 h-3" />
            {notifyMutation.isPending ? t.feasts.sending : t.feasts.sendReminders}
          </Button>
        )}
      </div>
      <div className="space-y-2">
        {upcoming.slice(0, 5).map((feast, i) => {
          const feastDay = new Date(feast.gregorianDate);
          feastDay.setHours(0, 0, 0, 0);
          const diffDays = Math.round((feastDay.getTime() - todayDate.getTime()) / (1000 * 60 * 60 * 24));
          const timeLabel = diffDays === 0 ? t.feasts.today : diffDays === 1 ? t.feasts.tomorrow : t.feasts.inDays.replace("{n}", String(diffDays));

          return (
            <div key={`${feast.feastId}-${i}`} className="flex items-center justify-between gap-2" data-testid={`upcoming-feast-${i}`}>
              <div className="flex items-center gap-2 min-w-0">
                <div className={cn(
                  "w-2 h-2 rounded-full flex-shrink-0",
                  feast.type === "spring" ? "bg-emerald-500" :
                  feast.type === "fall" ? "bg-amber-500" :
                  feast.type === "sabbath" ? "bg-violet-500" :
                  feast.type === "custom" ? "bg-pink-500" : "bg-sky-500"
                )} />
                <span className="font-sans text-sm text-foreground truncate">{translateFeastName(feast.name, language)}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {locationHook.location && (() => {
                  const isSabbath = feast.feastId === "weekly-sabbath";
                  if (isSabbath) {
                    const friDate = new Date(feast.gregorianDate);
                    friDate.setDate(friDate.getDate() - 1);
                    const friSunset = getSunsetTime(locationHook.location!.lat, locationHook.location!.lng, friDate);
                    const satSunset = getSunsetTime(locationHook.location!.lat, locationHook.location!.lng, feast.gregorianDate);
                    return (friSunset || satSunset) ? (
                      <span className="font-sans text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                        <Sunset className="w-3 h-3" />
                        {friSunset && <>{t.feasts.sundownFri} {formatSunsetTime(friSunset, locale)}</>}
                        {friSunset && satSunset && <span className="mx-0.5 text-amber-500/50">–</span>}
                        {satSunset && <>{t.feasts.sundownSat} {formatSunsetTime(satSunset, locale)}</>}
                      </span>
                    ) : null;
                  }
                  const eveDate = new Date(feast.gregorianDate);
                  eveDate.setDate(eveDate.getDate() - 1);
                  const sunsetEve = getSunsetTime(locationHook.location!.lat, locationHook.location!.lng, eveDate);
                  return sunsetEve ? (
                    <span className="font-sans text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                      <Sunset className="w-3 h-3" />
                      {formatSunsetTime(sunsetEve, locale)}
                    </span>
                  ) : null;
                })()}
                <span className="font-sans text-xs text-muted-foreground">
                  {feast.gregorianDate.toLocaleDateString(locale, { month: "short", day: "numeric" })}
                </span>
                <Badge variant="outline" className={cn(
                  "text-[10px] font-sans",
                  diffDays === 0 ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30" :
                  diffDays <= 2 ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30" :
                  "bg-muted text-muted-foreground"
                )}>
                  {timeLabel}
                </Badge>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CalendarSettingsPanel({
  settings,
  onSettingsChange
}: {
  settings: CalendarSettings;
  onSettingsChange: (s: CalendarSettings) => void;
}) {
  const { t, language } = useLanguage();
  const locationHook = useLocation();
  const locale = language === "es" ? "es-ES" : "en-US";
  const [showSecurityDialog, setShowSecurityDialog] = useState(false);

  const todaySunset = useMemo(() => {
    if (!locationHook.location) return null;
    return getSunsetTime(locationHook.location.lat, locationHook.location.lng, new Date());
  }, [locationHook.location]);

  const handleEnableLocation = useCallback(() => {
    setShowSecurityDialog(false);
    locationHook.enable();
  }, [locationHook]);

  return (
    <div className="space-y-4" data-testid="calendar-settings-panel">
      <div className="flex items-center gap-2 mb-1">
        <Settings2 className="w-4 h-4 text-muted-foreground" />
        <h3 className="font-sans font-bold text-sm uppercase tracking-wider text-muted-foreground">
          {t.feasts.calendarSettings}
        </h3>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
            <Moon className="w-3 h-3 inline mr-1" />
            {t.feasts.moonReckoning}
          </Label>
          <Select
            value={settings.moonType}
            onValueChange={(v: MoonType) => {
              const updated = { ...settings, moonType: v };
              onSettingsChange(updated);
              saveCalendarSettings(updated);
            }}
          >
            <SelectTrigger className="font-sans text-sm" data-testid="select-moon-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dark" data-testid="option-dark-moon">{t.feasts.darkMoonFull}</SelectItem>
              <SelectItem value="waxing_crescent" data-testid="option-waxing-moon">{t.feasts.waxingCrescentFull}</SelectItem>
              <SelectItem value="lighted" data-testid="option-lighted-moon">{t.feasts.lightedMoonFull}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5 block">
            {t.feasts.sabbathReckoning}
          </Label>
          <Select
            value={settings.sabbathType}
            onValueChange={(v: SabbathType) => {
              const updated = { ...settings, sabbathType: v };
              onSettingsChange(updated);
              saveCalendarSettings(updated);
            }}
          >
            <SelectTrigger className="font-sans text-sm" data-testid="select-sabbath-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="saturday" data-testid="option-saturday-sabbath">{t.feasts.saturdayFull}</SelectItem>
              <SelectItem value="lunar" data-testid="option-lunar-sabbath">{t.feasts.lunarFull}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <p className="font-sans text-[11px] text-muted-foreground/60 italic">
        {settings.moonType === "dark" && t.feasts.darkMoonDesc}
        {settings.moonType === "waxing_crescent" && t.feasts.waxingCrescentDesc}
        {settings.moonType === "lighted" && t.feasts.lightedMoonDesc}
        {settings.sabbathType === "lunar" && ` ${t.feasts.lunarSabbathDesc}`}
      </p>

      <div className="border-t border-border/50 pt-4 mt-4">
        <div className="flex items-center gap-2 mb-3">
          <MapPin className="w-4 h-4 text-muted-foreground" />
          <h3 className="font-sans font-bold text-sm uppercase tracking-wider text-muted-foreground">
            {t.feasts.locationServices}
          </h3>
        </div>

        {locationHook.state === "enabled" && locationHook.location ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="font-sans text-sm text-foreground">{t.feasts.locationEnabled}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="font-sans text-xs text-muted-foreground hover:text-destructive"
                onClick={locationHook.disable}
                data-testid="button-disable-location"
              >
                {t.feasts.disableLocation}
              </Button>
            </div>
            {todaySunset && (
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2" data-testid="text-sunset-time">
                <Sunset className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span className="font-sans text-sm text-amber-700 dark:text-amber-400">
                  {t.feasts.sundownToday}: {formatSunsetTime(todaySunset, locale)}
                </span>
              </div>
            )}
          </div>
        ) : locationHook.state === "loading" ? (
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="font-sans text-sm">{t.feasts.updatingLocation}</span>
          </div>
        ) : locationHook.state === "denied" ? (
          <div className="space-y-2">
            <p className="font-sans text-sm text-destructive">{t.feasts.locationDenied}</p>
          </div>
        ) : locationHook.state === "unsupported" ? (
          <p className="font-sans text-sm text-muted-foreground">{t.feasts.locationUnsupported}</p>
        ) : (
          <div className="space-y-2">
            <p className="font-sans text-[11px] text-muted-foreground/60 italic">
              {t.feasts.locationHint}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="font-sans text-sm gap-2"
              onClick={() => setShowSecurityDialog(true)}
              data-testid="button-enable-location"
            >
              <MapPin className="w-3.5 h-3.5" />
              {t.feasts.enableLocation}
            </Button>
          </div>
        )}
      </div>

      <Dialog open={showSecurityDialog} onOpenChange={setShowSecurityDialog}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-location-security">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-500/15">
                <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <DialogTitle className="font-sans text-lg">
                {t.feasts.locationSecureTitle}
              </DialogTitle>
            </div>
            <DialogDescription className="font-sans text-sm text-muted-foreground pt-2">
              {t.feasts.locationSecureBody}
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-2.5 py-3">
            {[
              t.feasts.locationSecureBullet1,
              t.feasts.locationSecureBullet2,
              t.feasts.locationSecureBullet3,
              t.feasts.locationSecureBullet4,
            ].map((item, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                <span className="font-sans text-sm text-foreground">{item}</span>
              </li>
            ))}
          </ul>
          <DialogFooter className="flex gap-2 sm:gap-2">
            <Button
              variant="outline"
              onClick={() => setShowSecurityDialog(false)}
              className="font-sans"
              data-testid="button-location-cancel"
            >
              {t.feasts.locationSecureCancel}
            </Button>
            <Button
              onClick={handleEnableLocation}
              className="font-sans bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
              data-testid="button-location-continue"
            >
              <MapPin className="w-4 h-4" />
              {t.feasts.locationSecureContinue}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CalendarView({ settings, customFeasts = [] }: { settings: CalendarSettings; customFeasts?: any[] }) {
  const { t, language } = useLanguage();
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const goToPrev = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(viewYear - 1); }
    else setViewMonth(viewMonth - 1);
  };
  const goToNext = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(viewYear + 1); }
    else setViewMonth(viewMonth + 1);
  };
  const goToToday = () => { setViewYear(now.getFullYear()); setViewMonth(now.getMonth()); };

  const feasts = useMemo(() => {
    const calFeasts = getAllFeastsForMonth(viewYear, viewMonth, settings);
    const hasOverrides = customFeasts.some((cf: any) => matchCustomToLevitical(cf.name) !== null);
    if (!hasOverrides) {
      return applyCustomFeastOverrides(calFeasts, customFeasts)
        .sort((a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime());
    }
    const yearFeasts = getLeviticalFeasts(viewYear, settings.moonType);
    const overridden = applyCustomFeastOverrides(yearFeasts, customFeasts);
    if (settings.sabbathType === "lunar") {
      overridden.push(...getLunarSabbaths(viewYear, settings.moonType));
    }
    const inMonth = overridden.filter(f =>
      f.gregorianDate.getFullYear() === viewYear && f.gregorianDate.getMonth() === viewMonth
    );
    return inMonth.sort((a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime());
  }, [viewYear, viewMonth, settings, customFeasts]);

  const saturdaySabbaths = useMemo(() => {
    if (settings.sabbathType === "saturday") {
      return getWeeklySabbaths(viewYear, viewMonth);
    }
    return [];
  }, [viewYear, viewMonth, settings.sabbathType]);

  const hebrewMonths = useMemo(
    () => getHebrewMonths(viewYear, settings.moonType),
    [viewYear, settings.moonType]
  );

  const firstDay = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const getHebrewInfo = (day: number) => {
    const date = new Date(viewYear, viewMonth, day);
    for (const hm of hebrewMonths) {
      if (date >= hm.startDate && date <= hm.endDate) {
        const diff = Math.round((date.getTime() - hm.startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
        return { month: hm.name, day: diff };
      }
    }
    return null;
  };

  const getFeastsForDay = (day: number) => {
    return feasts.filter(f => f.gregorianDate.getDate() === day);
  };

  const feastRanges = useMemo(() => {
    const ranges = new Map<string, { startDay: number; endDay: number; type: string }>();
    const multiDayIds = new Set<string>();
    const feastDays = new Map<string, number[]>();
    for (const f of feasts) {
      if (f.isLunarSabbath || f.feastId === "new-moon") continue;
      const d = f.gregorianDate.getDate();
      const existing = feastDays.get(f.feastId);
      if (existing) {
        existing.push(d);
        multiDayIds.add(f.feastId);
      } else {
        feastDays.set(f.feastId, [d]);
      }
    }
    for (const id of multiDayIds) {
      const days = feastDays.get(id)!;
      const feast = feasts.find(f => f.feastId === id);
      ranges.set(id, {
        startDay: Math.min(...days),
        endDay: Math.max(...days),
        type: feast?.type || "other",
      });
    }
    return ranges;
  }, [feasts]);

  const getFeastRangeInfo = (day: number) => {
    for (const [, range] of feastRanges) {
      if (day >= range.startDay && day <= range.endDay) {
        return {
          inRange: true,
          isFirst: day === range.startDay,
          isLast: day === range.endDay,
          type: range.type,
        };
      }
    }
    return { inRange: false, isFirst: false, isLast: false, type: "" };
  };

  const isSabbath = (day: number) => {
    if (settings.sabbathType === "saturday") {
      return saturdaySabbaths.some(s => s.getDate() === day);
    }
    return feasts.some(f => f.gregorianDate.getDate() === day && f.isLunarSabbath);
  };

  const isToday = (day: number) => {
    return viewYear === now.getFullYear() && viewMonth === now.getMonth() && day === now.getDate();
  };

  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const selectedFeasts = selectedDay ? getFeastsForDay(selectedDay) : [];
  const selectedHebrew = selectedDay ? getHebrewInfo(selectedDay) : null;
  const selectedIsSabbath = selectedDay ? isSabbath(selectedDay) : false;

  return (
    <div data-testid="calendar-view">
      <div className="flex items-center justify-between mb-4">
        <Button variant="ghost" size="icon" onClick={goToPrev} data-testid="button-prev-month">
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <div className="text-center">
          <h3 className="font-serif text-lg font-bold text-foreground" data-testid="text-calendar-month">
            {t.feasts.months[viewMonth]} {viewYear}
          </h3>
          <button
            onClick={goToToday}
            className="font-sans text-xs text-primary hover:underline"
            data-testid="button-go-today"
          >
            {t.feasts.today}
          </button>
        </div>
        <Button variant="ghost" size="icon" onClick={goToNext} data-testid="button-next-month">
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid grid-cols-7 mb-1">
        {t.feasts.days.map(d => (
          <div key={d} className="text-center font-sans text-[10px] font-bold uppercase tracking-wider text-muted-foreground py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-px bg-border/30 rounded-lg overflow-hidden border border-border/50">
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} className="bg-card/50 min-h-[60px] sm:min-h-[80px]" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dayFeasts = getFeastsForDay(day);
          const sabbath = isSabbath(day);
          const today = isToday(day);
          const hebrew = getHebrewInfo(day);
          const selected = selectedDay === day;
          const rangeInfo = getFeastRangeInfo(day);

          return (
            <button
              key={day}
              onClick={() => setSelectedDay(selected ? null : day)}
              data-testid={`calendar-day-${day}`}
              className={cn(
                "bg-card min-h-[60px] sm:min-h-[80px] p-1 text-left transition-all relative flex flex-col",
                sabbath && "bg-violet-500/5",
                rangeInfo.inRange && rangeInfo.type === "spring" && "bg-emerald-500/8",
                rangeInfo.inRange && rangeInfo.type === "fall" && "bg-amber-500/8",
                rangeInfo.inRange && rangeInfo.type === "other" && "bg-sky-500/8",
                rangeInfo.inRange && rangeInfo.type === "custom" && "bg-pink-500/8",
                rangeInfo.isFirst && rangeInfo.type === "spring" && "ring-1 ring-inset ring-emerald-500/30",
                rangeInfo.isFirst && rangeInfo.type === "fall" && "ring-1 ring-inset ring-amber-500/30",
                rangeInfo.isFirst && rangeInfo.type === "other" && "ring-1 ring-inset ring-sky-500/30",
                rangeInfo.isFirst && rangeInfo.type === "custom" && "ring-1 ring-inset ring-pink-500/30",
                rangeInfo.isLast && rangeInfo.type === "spring" && "ring-1 ring-inset ring-emerald-500/30",
                rangeInfo.isLast && rangeInfo.type === "fall" && "ring-1 ring-inset ring-amber-500/30",
                rangeInfo.isLast && rangeInfo.type === "other" && "ring-1 ring-inset ring-sky-500/30",
                rangeInfo.isLast && rangeInfo.type === "custom" && "ring-1 ring-inset ring-pink-500/30",
                today && "ring-2 ring-primary ring-inset",
                selected && "bg-accent",
                "hover:bg-accent/50"
              )}
            >
              <div className="flex items-start justify-between">
                <span className={cn(
                  "font-sans text-xs sm:text-sm font-medium",
                  today ? "text-primary font-bold" : "text-foreground"
                )}>
                  {day}
                </span>
                {hebrew && (
                  <span className="font-sans text-[8px] sm:text-[9px] text-muted-foreground/50">
                    {hebrew.day}
                  </span>
                )}
              </div>

              {sabbath && !dayFeasts.some(f => f.isLunarSabbath) && (
                <div className="mt-auto">
                  <div className="w-full bg-violet-500/20 rounded-sm px-0.5 py-px">
                    <span className="font-sans text-[7px] sm:text-[8px] text-violet-700 dark:text-violet-400 font-semibold truncate block">
                      {language === "es" ? "Shabat" : "Sabbath"}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-0.5 mt-auto">
                {dayFeasts.slice(0, 2).map((f, fi) => (
                  <div
                    key={fi}
                    className={cn(
                      "w-full rounded-sm px-0.5 py-px",
                      f.type === "spring" ? "bg-emerald-500/20" :
                      f.type === "fall" ? "bg-amber-500/20" :
                      f.type === "sabbath" ? "bg-violet-500/20" :
                      f.type === "custom" ? "bg-pink-500/20" :
                      "bg-sky-500/20"
                    )}
                  >
                    <span className={cn(
                      "font-sans text-[7px] sm:text-[8px] font-semibold truncate block",
                      f.type === "spring" ? "text-emerald-700 dark:text-emerald-400" :
                      f.type === "fall" ? "text-amber-700 dark:text-amber-400" :
                      f.type === "sabbath" ? "text-violet-700 dark:text-violet-400" :
                      f.type === "custom" ? "text-pink-700 dark:text-pink-400" :
                      "text-sky-700 dark:text-sky-400"
                    )}>
                      {translateFeastName(f.name, language).replace(/\(.*\)/, "").trim()}
                    </span>
                  </div>
                ))}
                {dayFeasts.length > 2 && (
                  <span className="font-sans text-[7px] text-muted-foreground">+{dayFeasts.length - 2} {language === "es" ? "más" : "more"}</span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {selectedDay && (
        <div className="mt-4 bg-card border border-border/50 rounded-xl p-4 animate-in fade-in slide-in-from-top-2 duration-200" data-testid="selected-day-detail">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="font-serif text-base font-bold text-foreground">
                {t.feasts.months[viewMonth]} {selectedDay}, {viewYear}
              </h4>
              {selectedHebrew && (
                <p className="font-sans text-xs text-muted-foreground">
                  {selectedHebrew.month}, {language === "es" ? "Día" : "Day"} {selectedHebrew.day}
                </p>
              )}
            </div>
            <Button variant="ghost" size="icon" onClick={() => setSelectedDay(null)}>
              <X className="w-4 h-4" />
            </Button>
          </div>

          {selectedIsSabbath && !selectedFeasts.some(f => f.isLunarSabbath) && (
            <div className="flex items-center gap-2 mb-3 bg-violet-500/10 rounded-lg p-2">
              <div className="w-2 h-2 rounded-full bg-violet-500" />
              <span className="font-sans text-sm text-violet-700 dark:text-violet-400 font-medium">
                {language === "es"
                  ? (settings.sabbathType === "lunar" ? "Shabat Lunar" : "Shabat Semanal (Shabbat)")
                  : (settings.sabbathType === "lunar" ? "Lunar Sabbath" : "Weekly Sabbath (Shabbat)")}
              </span>
            </div>
          )}

          {selectedFeasts.length > 0 ? (
            <div className="space-y-2">
              {selectedFeasts.map((feast, i) => (
                <div key={i} className={cn(
                  "p-3 rounded-lg border-l-4",
                  feast.type === "spring" ? "bg-emerald-500/5 border-l-emerald-500" :
                  feast.type === "fall" ? "bg-amber-500/5 border-l-amber-500" :
                  feast.type === "sabbath" ? "bg-violet-500/5 border-l-violet-500" :
                  feast.type === "custom" ? "bg-pink-500/5 border-l-pink-500" :
                  "bg-sky-500/5 border-l-sky-500"
                )}>
                  <div className="flex items-center gap-2 mb-1">
                    <h5 className="font-serif font-bold text-sm text-foreground">{translateFeastName(feast.name, language)}</h5>
                    <span className="font-sans text-xs italic text-muted-foreground">{feast.hebrewName}</span>
                  </div>
                  <p className="font-sans text-xs text-foreground/70">{translateFeastDesc(feast.description, language)}</p>
                </div>
              ))}
            </div>
          ) : !selectedIsSabbath ? (
            <p className="font-sans text-sm text-muted-foreground italic">{language === "es" ? "No hay fiestas este día" : "No feasts on this day"}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

function AddFeastDialog({ onAdd }: { onAdd: (feast: { name: string; hebrewName?: string; date: string; endDate?: string; description?: string }) => void }) {
  const { t, language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [hebrewName, setHebrewName] = useState("");
  const [date, setDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [description, setDescription] = useState("");
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleSubmit = () => {
    if (!name.trim() || !date.trim()) {
      toast({ title: t.feasts.nameAndDateRequired, variant: "destructive" });
      return;
    }
    onAdd({ name: name.trim(), hebrewName: hebrewName.trim() || undefined, date, endDate: endDate.trim() || undefined, description: description.trim() || undefined });
    setName(""); setHebrewName(""); setDate(""); setEndDate(""); setDescription("");
    setOpen(false);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImporting(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64 = reader.result as string;
          const res = await apiRequest("POST", "/api/feast-photo-import", { image: base64 });
          const data = await res.json();

          if (data.feasts && data.feasts.length > 0) {
            for (const feast of data.feasts) {
              onAdd({
                name: feast.name,
                hebrewName: feast.hebrewName || undefined,
                date: feast.date || new Date().toISOString().split("T")[0],
                description: feast.description || undefined,
              });
            }
            toast({ title: t.feasts.importedFeasts.replace("{n}", String(data.feasts.length)) });
          } else {
            toast({ title: data.error || t.feasts.noFeastsInImage, variant: "destructive" });
          }
        } catch (err) {
          toast({ title: t.feasts.failedProcessImage, variant: "destructive" });
        }
        setImporting(false);
      };
      reader.readAsDataURL(file);
    } catch {
      setImporting(false);
      toast({ title: t.feasts.failedReadFile, variant: "destructive" });
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="font-sans gap-1.5" data-testid="button-add-feast">
          <Plus className="w-3.5 h-3.5" />
          {t.feasts.addFeast}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">{t.feasts.addCustomFeast}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="font-sans gap-1.5 flex-1"
              onClick={() => fileInputRef.current?.click()}
              disabled={importing}
              data-testid="button-upload-photo"
            >
              {importing ? (
                <span className="animate-spin w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
              {importing ? t.feasts.processing : t.feasts.importFromPhoto}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground font-sans">{t.feasts.orTypeManually}</span>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <Label className="font-sans text-xs">{t.feasts.feastName} *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.feasts.feastNameExample}
                className="font-sans"
                data-testid="input-feast-name"
              />
            </div>
            <div>
              <Label className="font-sans text-xs">{t.feasts.hebrewName}</Label>
              <Input
                value={hebrewName}
                onChange={(e) => setHebrewName(e.target.value)}
                placeholder="e.g. Yom HaZikaron"
                className="font-sans"
                data-testid="input-feast-hebrew-name"
              />
            </div>
            <div>
              <Label className="font-sans text-xs">{t.feasts.feastDate} *</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="font-sans"
                data-testid="input-feast-date"
              />
            </div>
            <div>
              <Label className="font-sans text-xs">{t.feasts.endDateOptional}</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="font-sans"
                data-testid="input-feast-end-date"
              />
            </div>
            <div>
              <Label className="font-sans text-xs">{t.feasts.description}</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t.feasts.descriptionPlaceholder}
                className="font-sans resize-none"
                rows={2}
                data-testid="input-feast-description"
              />
            </div>
          </div>

          <Button onClick={handleSubmit} className="w-full font-sans" data-testid="button-submit-feast">
            {t.feasts.addFeast}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function CustomFeastRow({ feast }: { feast: any }) {
  const { t, language } = useLanguage();
  const locale = language === "es" ? "es-ES" : "en-US";
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(feast.name);
  const [editDate, setEditDate] = useState(feast.date);
  const [editEndDate, setEditEndDate] = useState(feast.endDate || "");
  const [editDescription, setEditDescription] = useState(feast.description || "");

  useEffect(() => {
    setEditName(feast.name);
    setEditDate(feast.date);
    setEditEndDate(feast.endDate || "");
    setEditDescription(feast.description || "");
  }, [feast.name, feast.date, feast.endDate, feast.description]);

  const matchedId = matchCustomToLevitical(feast.name);

  const updateMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `/api/custom-feasts/${feast.id}`, {
        name: editName,
        date: editDate,
        endDate: editEndDate || null,
        description: editDescription || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-feasts"] });
      toast({ title: t.feasts.feastUpdated });
      setEditing(false);
    },
    onError: () => toast({ title: t.feasts.failedUpdate, variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/custom-feasts/${feast.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-feasts"] });
      toast({ title: t.feasts.customFeastRemoved });
    },
  });

  if (editing) {
    return (
      <div className="bg-muted/30 rounded-lg px-3 py-3 space-y-2" data-testid={`custom-feast-edit-${feast.id}`}>
        <div className="flex gap-2">
          <Input
            data-testid={`input-edit-feast-name-${feast.id}`}
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            placeholder={t.feasts.feastNamePlaceholder}
            className="h-8 text-sm"
          />
          <Input
            data-testid={`input-edit-feast-date-${feast.id}`}
            type="date"
            value={editDate}
            onChange={(e) => setEditDate(e.target.value)}
            className="h-8 text-sm w-[150px] shrink-0"
          />
        </div>
        <div className="flex gap-2">
          <Input
            data-testid={`input-edit-feast-end-date-${feast.id}`}
            type="date"
            value={editEndDate}
            onChange={(e) => setEditEndDate(e.target.value)}
            placeholder={t.feasts.endDateOptional}
            className="h-8 text-sm w-[150px] shrink-0"
          />
          <Input
            data-testid={`input-edit-feast-desc-${feast.id}`}
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            placeholder={t.feasts.descriptionOptional}
            className="h-8 text-sm"
          />
        </div>
        <div className="flex justify-end gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => {
              setEditName(feast.name);
              setEditDate(feast.date);
              setEditEndDate(feast.endDate || "");
              setEditDescription(feast.description || "");
              setEditing(false);
            }}
            data-testid={`button-cancel-edit-${feast.id}`}
          >
            {t.common.cancel}
          </Button>
          <Button
            size="sm"
            className="h-7 text-xs gap-1"
            onClick={() => updateMutation.mutate()}
            disabled={!editName.trim() || !editDate || updateMutation.isPending}
            data-testid={`button-save-feast-${feast.id}`}
          >
            <Check className="w-3 h-3" />
            {updateMutation.isPending ? t.feasts.saving : t.common.save}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex items-center justify-between bg-muted/30 rounded-lg px-3 py-2"
      data-testid={`custom-feast-${feast.id}`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="font-sans text-sm font-medium text-foreground truncate">{feast.name}</span>
        {matchedId && (
          <Badge variant="outline" className="text-[10px] shrink-0">{t.feasts.overrides}</Badge>
        )}
        <span className="font-sans text-xs text-muted-foreground shrink-0">
          {new Date(feast.date + "T00:00:00").toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" })}
          {feast.endDate && ` – ${new Date(feast.endDate + "T00:00:00").toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" })}`}
        </span>
      </div>
      <div className="flex items-center gap-0.5 shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setEditing(true)}
          data-testid={`button-edit-feast-${feast.id}`}
        >
          <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => deleteMutation.mutate()}
          disabled={deleteMutation.isPending}
          data-testid={`button-delete-feast-${feast.id}`}
        >
          <Trash2 className="w-3.5 h-3.5 text-destructive" />
        </Button>
      </div>
    </div>
  );
}

function CustomFeastsManager({ customFeasts }: { customFeasts: any[] }) {
  const { t } = useLanguage();
  if (customFeasts.length === 0) return null;

  return (
    <div className="mt-4 pt-4 border-t border-border/30" data-testid="custom-feasts-manager">
      <h4 className="font-sans text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
        {t.feasts.yourObservedDates}
      </h4>
      <div className="space-y-2">
        {customFeasts.map((feast: any) => {
          return (
            <CustomFeastRow key={feast.id} feast={feast} />
          );
        })}
      </div>
    </div>
  );
}

export default function FeastsPage() {
  const [search, setSearch] = useState("");
  const [settings, setSettings] = useState<CalendarSettings>(loadCalendarSettings());
  const [activeTab, setActiveTab] = useState("calendar");
  const [showSettings, setShowSettings] = useState(false);
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const locationHook = useLocation();
  const { transformData } = useSacredNames();
  const localized = useMemo(() => transformData(getLocalizedFeasts(language)), [language, transformData]);

  const { data: userCustomFeasts = [] } = useQuery<any[]>({
    queryKey: ["/api/custom-feasts"],
    enabled: !!user,
  });

  const addFeastMutation = useMutation({
    mutationFn: async (feast: { name: string; hebrewName?: string; date: string; endDate?: string; description?: string }) => {
      await apiRequest("POST", "/api/custom-feasts", {
        name: feast.name,
        hebrewName: feast.hebrewName || null,
        date: feast.date,
        endDate: feast.endDate || null,
        description: feast.description || null,
        type: "custom",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/custom-feasts"] });
      toast({ title: t.feasts.customFeastAdded });
    },
    onError: () => {
      toast({ title: t.feasts.signInToSave, variant: "destructive" });
    },
  });

  const filtered = localized.filter((feast) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      feast.name.toLowerCase().includes(q) ||
      feast.hebrewName.toLowerCase().includes(q) ||
      feast.description.toLowerCase().includes(q) ||
      feast.date.toLowerCase().includes(q) ||
      feast.scriptures.some((s) => s.toLowerCase().includes(q))
    );
  });

  const springFeasts = filtered.filter((f) => f.type === "spring");
  const fallFeasts = filtered.filter((f) => f.type === "fall");
  const sabbath = filtered.filter((f) => f.type === "sabbath");
  const other = filtered.filter((f) => f.type === "other");

  const feastDateMap = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const levitical = getLeviticalFeasts(year, settings.moonType);
    const overridden = userCustomFeasts.length > 0 ? applyCustomFeastOverrides(levitical, userCustomFeasts) : levitical;
    const map = new Map<string, { date: Date; endDate?: Date }>();
    for (const f of overridden) {
      const existing = map.get(f.feastId);
      if (!existing) {
        map.set(f.feastId, { date: f.gregorianDate });
      } else {
        if (f.gregorianDate > existing.date) {
          map.set(f.feastId, { date: existing.date, endDate: f.gregorianDate });
        }
      }
    }
    return map;
  }, [settings.moonType, userCustomFeasts]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <div className="flex items-start justify-between gap-4 mb-2">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground" data-testid="text-feasts-title">
              {t.feasts.title}
            </h1>
            <p className="font-sans text-sm text-muted-foreground leading-relaxed mt-1" data-testid="text-feasts-subtitle">
              {t.feasts.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowSettings(!showSettings)}
              className={showSettings ? "text-primary" : ""}
              data-testid="button-toggle-settings"
            >
              <Settings2 className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-3">
          <div className="flex items-center gap-1 text-[10px] font-sans text-muted-foreground/60">
            <Moon className="w-3 h-3" />
            <span>{getMoonTypeLabel(settings.moonType, language)}</span>
            <span className="mx-1">|</span>
            <span>{getSabbathTypeLabel(settings.sabbathType, language)}</span>
          </div>
        </div>
      </div>

      {showSettings && (
        <div className="bg-card border border-border/50 rounded-xl p-4 mb-6">
          <CalendarSettingsPanel settings={settings} onSettingsChange={setSettings} />
          {user && userCustomFeasts.length > 0 && (
            <CustomFeastsManager customFeasts={userCustomFeasts} />
          )}
        </div>
      )}

      <UpcomingFeastsBanner settings={settings} customFeasts={userCustomFeasts} userId={user?.id} />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <TabsList className="font-sans">
            <TabsTrigger value="calendar" className="gap-1.5" data-testid="tab-calendar">
              <Calendar className="w-3.5 h-3.5" />
              {t.feasts.calendar}
            </TabsTrigger>
            <TabsTrigger value="list" className="gap-1.5" data-testid="tab-list">
              <List className="w-3.5 h-3.5" />
              {t.feasts.feastList}
            </TabsTrigger>
          </TabsList>
          <AddFeastDialog onAdd={(feast) => addFeastMutation.mutate(feast)} />
        </div>

        <TabsContent value="calendar" className="mt-0">
          <CalendarView settings={settings} customFeasts={userCustomFeasts} />
        </TabsContent>

        <TabsContent value="list" className="mt-0">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-feast-search"
              placeholder={t.feasts.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 font-sans"
            />
          </div>

          <div className="space-y-8">

            {sabbath.length > 0 && (
              <section>
                <h2 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2" data-testid="text-section-sabbath">
                  <div className="w-2 h-2 rounded-full bg-violet-500" />
                  {t.feasts.weeklySabbath}
                </h2>
                <div className="space-y-3">
                  {sabbath.map((feast) => (
                    <FeastCard key={feast.id} feast={feast} index={localized.findIndex(f => f.id === feast.id)} calculatedDate={feastDateMap.get(feast.id)} userLocation={locationHook.location} />
                  ))}
                </div>
              </section>
            )}

            {springFeasts.length > 0 && (
              <section>
                <h2 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2" data-testid="text-section-spring">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  {t.feasts.springFeasts}
                </h2>
                <div className="space-y-3">
                  {springFeasts.map((feast) => (
                    <FeastCard key={feast.id} feast={feast} index={localized.findIndex(f => f.id === feast.id)} calculatedDate={feastDateMap.get(feast.id)} userLocation={locationHook.location} />
                  ))}
                </div>
              </section>
            )}

            {fallFeasts.length > 0 && (
              <section>
                <h2 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2" data-testid="text-section-fall">
                  <div className="w-2 h-2 rounded-full bg-amber-500" />
                  {t.feasts.fallFeasts}
                </h2>
                <div className="space-y-3">
                  {fallFeasts.map((feast) => (
                    <FeastCard key={feast.id} feast={feast} index={localized.findIndex(f => f.id === feast.id)} calculatedDate={feastDateMap.get(feast.id)} userLocation={locationHook.location} />
                  ))}
                </div>
              </section>
            )}

            {other.length > 0 && (
              <section>
                <h2 className="font-serif text-xl font-bold text-foreground mb-4 flex items-center gap-2" data-testid="text-section-other">
                  <div className="w-2 h-2 rounded-full bg-sky-500" />
                  {t.feasts.otherAppointed}
                </h2>
                <div className="space-y-3">
                  {other.map((feast) => (
                    <FeastCard key={feast.id} feast={feast} index={localized.findIndex(f => f.id === feast.id)} calculatedDate={feastDateMap.get(feast.id)} userLocation={locationHook.location} />
                  ))}
                </div>
              </section>
            )}

            {filtered.length === 0 && (
              <div className="text-center py-12 text-muted-foreground font-sans">
                No feasts found matching "{search}"
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
      <EditModeToggle />
    </div>
  );
}
