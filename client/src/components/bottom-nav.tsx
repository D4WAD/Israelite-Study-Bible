import { Link, useLocation } from "wouter";
import { useEffect, useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { ChevronsRight } from "lucide-react";
import { useLayout } from "@/lib/layout-context";
import { useLanguage } from "@/lib/i18n";
import { usePremiumPanels } from "@/hooks/use-premium-panels";

const SHORT_TITLE_KEYS: Record<string, string> = {
  read: "readBible",
  "bible-ai": "bibleAI",
  search: "search",
  strongs: "strongs",
  dictionary: "dictionary",
  crudens: "crudens",
  kings: "kings",
  prophets: "prophets",
  maps: "maps",
  feasts: "feasts",
  laws: "laws",
  yahawashi: "yahawashi",
  lashawan: "lashawan",
  translator: "translator",
  bookmarks: "bookmarks",
  "clean-check": "cleanCheck",
  music: "music",
  community: "community",
  notifications: "notifications",
};

export function BottomNav() {
  const [location] = useLocation();
  const { panels } = useLayout();
  const { t, language } = useLanguage();
  const { canAccessPanel } = usePremiumPanels();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showHint, setShowHint] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      if (el.scrollLeft > 20) setShowHint(false);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setExpanded(false);
      }
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [expanded]);

  const handleTap = useCallback(() => {
    if (expanded) return;
    setExpanded(true);
  }, [expanded]);

  const handleLinkClick = useCallback(() => {
    setExpanded(false);
  }, []);

  return (
    <nav
      ref={navRef}
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-border/50 bg-card/95 backdrop-blur-md transition-all duration-300 ease-in-out"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      onClick={handleTap}
      data-testid="bottom-nav"
    >
      <div
        ref={scrollRef}
        className={cn(
          "flex items-stretch overflow-x-auto scrollbar-hide transition-all duration-300 ease-in-out",
          expanded ? "h-12" : "h-5"
        )}
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {panels.filter((item) => canAccessPanel(item.id)).map((item) => {
          const isActive =
            location === item.url ||
            (item.url !== "/" && location.startsWith(item.url));

          return (
            <Link
              key={item.id}
              href={item.url}
              aria-label={item.id === "study-progress" ? (language === "es" ? "Progreso del estudio" : "Bible Study Progress") : item.title}
              aria-current={isActive ? "page" : undefined}
              onClick={handleLinkClick}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 font-sans font-medium transition-all duration-300 shrink-0",
                expanded ? "text-[9px] px-3 min-w-[4rem]" : "text-[8px] px-2 min-w-[2.5rem]",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "transition-all duration-300",
                  expanded ? "h-4 w-4" : "h-3 w-3",
                  isActive && "scale-110"
                )}
                strokeWidth={isActive ? 2.5 : 1.75}
              />
              {expanded && (
                <span className="whitespace-nowrap">
                  {item.id === "study-progress" ? (language === "es" ? "Progreso" : "Progress")
                    : (SHORT_TITLE_KEYS[item.id] && (t.navShort as Record<string, string>)[SHORT_TITLE_KEYS[item.id]]) || item.shortTitle}
                </span>
              )}
            </Link>
          );
        })}
      </div>
      {showHint && expanded && (
        <div className="absolute right-0 top-0 bottom-0 flex items-center pointer-events-none" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <div className="flex items-center gap-0.5 pr-1.5 pl-4 h-full bg-gradient-to-l from-card via-card/90 to-transparent">
            <ChevronsRight className="h-4 w-4 text-primary animate-pulse" />
          </div>
        </div>
      )}
    </nav>
  );
}
