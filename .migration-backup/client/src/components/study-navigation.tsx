import { Link, useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function StudyNavigation() {
  const [location] = useLocation();
  const { language } = useLanguage();
  const es = language === "es";
  return (
    <nav aria-label={es ? "Estudio bíblico" : "Bible study"} className="mb-6 flex gap-2 rounded-xl border bg-card p-1">
      {[
        { href: "/study-plan", label: es ? "Sesiones de estudio" : "Study Sessions" },
        { href: "/study-progress", label: es ? "Mi progreso" : "My Progress" },
      ].map(({ href, label }) => (
        <Link key={href} href={href} aria-current={location === href ? "page" : undefined}
          className={cn("flex min-h-11 flex-1 items-center justify-center rounded-lg px-3 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            location === href ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted")}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
