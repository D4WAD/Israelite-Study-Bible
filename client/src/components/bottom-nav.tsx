import { BookOpen, BookText, Search, Library, BookMarked, Crown, Scroll, Globe, CalendarDays, Languages } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const items = [
  { title: "Read", url: "/", icon: BookOpen },
  { title: "Search", url: "/search", icon: Search },
  { title: "Strong's", url: "/strongs", icon: BookText },
  { title: "Dictionary", url: "/dictionary", icon: Library },
  { title: "Cruden's", url: "/crudens", icon: BookMarked },
  { title: "Kings", url: "/kings", icon: Crown },
  { title: "Prophets", url: "/prophets", icon: Scroll },
  { title: "Maps", url: "/maps", icon: Globe },
  { title: "Feasts", url: "/feasts", icon: CalendarDays },
  { title: "Lashawan", url: "/lashawan-qadash", icon: Languages },
];

export function BottomNav() {
  const [location] = useLocation();

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-border/50 bg-card/95 backdrop-blur-md"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div
        className="flex items-stretch h-16 overflow-x-auto scrollbar-hide"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {items.map((item) => {
          const isActive =
            location === item.url ||
            (item.url !== "/" && location.startsWith(item.url));

          return (
            <Link
              key={item.title}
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
              <span className="whitespace-nowrap">{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
