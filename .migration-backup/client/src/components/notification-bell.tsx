import { Bell } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function NotificationBell() {
  const { user } = useAuth();

  const { data } = useQuery<{ count: number }>({
    queryKey: ["/api/notifications/unread-count"],
    enabled: !!user,
    refetchInterval: 30000,
  });

  if (!user) return null;

  const count = data?.count || 0;

  return (
    <Link href="/notifications">
      <Button
        variant="ghost"
        size="icon"
        className="relative h-8 w-8 text-muted-foreground hover:text-foreground"
        data-testid="button-notification-bell"
      >
        <Bell className="h-4 w-4" />
        {count > 0 && (
          <span
            data-testid="badge-unread-count"
            className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center"
          >
            {count > 99 ? "99+" : count}
          </span>
        )}
      </Button>
    </Link>
  );
}
