import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { X, Megaphone } from "lucide-react";
import { useLanguage } from "@/lib/i18n";
import { Link } from "wouter";

type Broadcast = {
  id: number;
  title: string;
  message: string;
  createdAt: string;
};

export function AnnouncementBanner() {
  const { t } = useLanguage();
  const [dismissed, setDismissed] = useState<number | null>(null);

  const { data: broadcasts } = useQuery<Broadcast[]>({
    queryKey: ["/api/notifications/broadcasts"],
    refetchInterval: 60000,
  });

  useEffect(() => {
    const stored = localStorage.getItem("isb-dismissed-banner");
    if (stored) setDismissed(parseInt(stored, 10));
  }, []);

  const latest = broadcasts?.[0];
  if (!latest) return null;
  if (dismissed && dismissed >= latest.id) return null;

  const handleDismiss = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDismissed(latest.id);
    localStorage.setItem("isb-dismissed-banner", String(latest.id));
  };

  return (
    <Link href="/notifications">
      <div
        data-testid="announcement-banner"
        className="relative bg-primary/10 border-b border-primary/20 px-4 py-2.5 cursor-pointer hover:bg-primary/15 transition-colors"
      >
        <div className="flex items-start gap-3 max-w-4xl mx-auto pr-8">
          <Megaphone className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-primary truncate" data-testid="text-banner-title">
              {latest.title}
            </p>
            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5" data-testid="text-banner-message">
              {latest.message}
            </p>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="absolute top-2 right-3 p-1 rounded-full hover:bg-primary/20 text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-dismiss-banner"
          aria-label={t.common.close}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </Link>
  );
}
