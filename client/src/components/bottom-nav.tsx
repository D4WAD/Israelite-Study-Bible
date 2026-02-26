import { Link, useLocation } from "wouter";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ChevronsRight } from "lucide-react";
import { useLayout } from "@/lib/layout-context";

export function BottomNav() {
  const [location] = useLocation();
  const { panels } = useLayout();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      if (el.scrollLeft > 20) setShowHint(false);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-border/50 bg-card/95 backdrop-blur-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div
        ref={scrollRef}
        className="flex items-stretch h-16 overflow-x-auto scrollbar-hide"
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
                "flex flex-col items-center justify-center gap-1 text-[10px] font-sans font-medium transition-colors px-4 min-w-[4.5rem] shrink-0",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon
                className={cn(
                  "h-5 w-5 transition-transform",
                  isActive && "scale-110"
                )}
                strokeWidth={isActive ? 2.5 : 1.75}
              />
              <span className="whitespace-nowrap">{item.shortTitle}</span>
            </Link>
          );
        })}
      </div>
      {showHint && (
        <div className="absolute right-0 top-0 bottom-0 flex items-center pointer-events-none" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
          <div className="flex items-center gap-0.5 pr-1.5 pl-4 h-full bg-gradient-to-l from-card via-card/90 to-transparent">
            <ChevronsRight className="h-4 w-4 text-primary animate-pulse" />
          </div>
        </div>
      )}
    </nav>
  );
}
