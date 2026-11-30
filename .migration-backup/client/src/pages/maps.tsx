import { useState, useMemo } from "react";
import { ChevronDown, ChevronUp, BookOpen, MapPin, Search, Globe } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { BIBLE_MAPS, getLocalizedMaps, type BibleMap, type LocalizedBibleMap } from "@/lib/maps-data";
import { ScriptureLink } from "@/components/scripture-link";
import { useLanguage } from "@/lib/i18n";

function LocationBadge({ location }: { location: string }) {
  const [, navigate] = useLocation();

  const handleClick = () => {
    const searchTerm = location.replace(/\s*\(.*?\)\s*/g, "").trim();
    sessionStorage.setItem("lumina_search_query", searchTerm);
    sessionStorage.setItem("lumina_search_tab", "verses");
    navigate("/search");
  };

  return (
    <button
      data-testid={`location-${location}`}
      onClick={handleClick}
      className="inline-flex items-center text-xs font-sans text-sky-700 dark:text-sky-400 bg-sky-500/10 border border-sky-500/25 rounded-full px-2.5 py-0.5 hover:bg-sky-500/20 hover:border-sky-500/40 cursor-pointer transition-colors"
    >
      {location}
    </button>
  );
}

function MapCard({ map, index }: { map: LocalizedBibleMap; index: number }) {
  const [expanded, setExpanded] = useState(false);
  const { t } = useLanguage();

  return (
    <div
      data-testid={`map-card-${index}`}
      className="bg-card border border-border/50 rounded-xl overflow-hidden border-l-4 border-l-sky-500 transition-all hover:shadow-md"
    >
      <button
        data-testid={`map-toggle-${index}`}
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-4 sm:p-5 flex items-start gap-3 sm:gap-4"
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-9 h-9 rounded-full bg-sky-500/15 flex items-center justify-center">
            <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h3 className="font-serif text-lg font-bold text-foreground leading-tight">
              {map.title}
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground flex-wrap">
            <span>{map.period}</span>
            <span className="text-border">|</span>
            <span>{map.scriptures.join(", ")}</span>
          </div>
        </div>

        <div className="flex-shrink-0 mt-1 text-muted-foreground">
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-0 space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          {map.images && map.images.length > 0 && map.images.map((src, i) => (
            <div key={i} className="rounded-lg overflow-hidden border border-border/50">
              <img
                src={src}
                alt={`${map.title}${map.images!.length > 1 ? ` (${i + 1})` : ""}`}
                data-testid={`map-image-${map.id}-${i}`}
                className="w-full h-auto object-contain"
                loading="lazy"
              />
            </div>
          ))}

          <p className="font-sans text-sm text-foreground/80 leading-relaxed">
            {map.description}
          </p>

          {map.notes && (
            <p className="font-sans text-sm text-foreground/70 italic border-l-2 border-primary/30 pl-3">
              {map.notes}
            </p>
          )}

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                {t.maps.keyLocations}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {map.keyLocations.map((loc) => (
                <LocationBadge key={loc} location={loc} />
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs font-sans font-semibold uppercase tracking-widest text-muted-foreground">
                {t.maps.scriptures}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {map.scriptures.map((ref) => (
                <ScriptureLink key={ref} reference={ref} />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TimelineBar() {
  const { t } = useLanguage();
  const eras = [
    { label: t.maps.patriarchs, color: "bg-amber-500" },
    { label: t.maps.exodus, color: "bg-orange-500" },
    { label: t.maps.conquest, color: "bg-red-500" },
    { label: t.maps.judges, color: "bg-rose-500" },
    { label: t.maps.unitedKingdom, color: "bg-purple-500" },
    { label: t.maps.dividedKingdom, color: "bg-indigo-500" },
    { label: t.maps.exileEmpires, color: "bg-blue-500" },
    { label: t.maps.returnNT, color: "bg-teal-500" },
  ];

  return (
    <div className="mb-8">
      <div className="flex rounded-full overflow-hidden h-2">
        {eras.map((era) => (
          <div key={era.label} className={cn("flex-1", era.color)} title={era.label} />
        ))}
      </div>
      <div className="flex justify-between mt-1.5 px-1">
        <span className="text-[9px] font-sans text-muted-foreground">c. 2300 BC</span>
        <span className="text-[9px] font-sans text-muted-foreground">c. 62 AD</span>
      </div>
    </div>
  );
}

export default function MapsPage() {
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState("");

  const localized = useMemo(() => getLocalizedMaps(language), [language]);

  const filtered = localized.filter((m) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return (
      m.title.toLowerCase().includes(q) ||
      m.period.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      m.keyLocations.some((l) => l.toLowerCase().includes(q)) ||
      m.scriptures.some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-6 sm:py-10 pb-24">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-sky-500/10 mb-4">
            <Globe className="w-7 h-7 text-sky-600 dark:text-sky-400" />
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground mb-2">
            {t.maps.title}
          </h1>
          <p className="text-sm font-sans text-muted-foreground max-w-md mx-auto">
            {t.maps.subtitle.replace("{count}", String(localized.length))}
          </p>
        </div>

        <TimelineBar />

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              data-testid="input-map-search"
              placeholder={t.maps.searchPlaceholder}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="pl-9 font-sans"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filtered.map((map, i) => (
            <MapCard key={map.id} map={map} index={i} />
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground font-sans">
              <Globe className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p>{t.maps.noResults}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
