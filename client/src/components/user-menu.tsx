import { useAuth } from "@/hooks/use-auth";
import { LogIn, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";

export function UserMenu() {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
    );
  }

  if (!user) {
    return (
      <Button
        data-testid="button-login"
        variant="ghost"
        size="icon"
        onClick={() => (window.location.href = "/api/login")}
        className="text-muted-foreground hover:text-foreground"
        title="Sign In"
      >
        <LogIn className="w-4 h-4" />
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-1">
      {user.profileImageUrl ? (
        <img
          src={user.profileImageUrl}
          alt={user.firstName || "User"}
          className="w-7 h-7 rounded-full border border-border/50"
          data-testid="img-user-avatar"
        />
      ) : (
        <div
          className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold"
          data-testid="img-user-avatar"
        >
          {(user.firstName?.[0] || user.email?.[0] || "U").toUpperCase()}
        </div>
      )}
      <Button
        data-testid="button-logout"
        variant="ghost"
        size="icon"
        onClick={() => logout()}
        className="text-muted-foreground hover:text-foreground h-8 w-8"
        title="Sign Out"
      >
        <LogOut className="w-3.5 h-3.5" />
      </Button>
    </div>
  );
}
