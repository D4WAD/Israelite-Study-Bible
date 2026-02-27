import { Link, useLocation } from "wouter";
import { useEffect, useRef, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { ChevronsRight } from "lucide-react";
import { useLayout } from "@/lib/layout-context";

export function BottomNav() {
  const [location] = useLocation();
  const { panels } = useLayout();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showHint, setShowHint] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleTap = useCallback(() => {
    if (expanded) return;
    setExpanded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setExpanded(false);
    }, 2000);
  }, [expanded]);

  return (
    <nav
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
        {panels.map((item) => {
          const isActive =
            location === item.url ||
            (item.url !== "/" && location.startsWith(item.url));

          return (
            <Link
              key={item.id}
              href={item.url}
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
                <span className="whitespace-nowrap">{item.shortTitle}</span>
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
