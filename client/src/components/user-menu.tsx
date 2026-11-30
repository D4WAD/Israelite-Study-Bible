import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { LogIn, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfileEditor } from "@/components/profile-editor";

export function UserMenu() {
  const { user, isLoading, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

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
    <>
      <div className="flex items-center gap-1">
        <button
          onClick={() => setProfileOpen(true)}
          className="min-h-11 min-w-11 flex items-center justify-center rounded-full transition-opacity hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          aria-label="Edit Profile"
          title="Edit Profile"
          data-testid="button-edit-profile"
        >
          {user.profileImageUrl ? (
            <img
              src={user.profileImageUrl}
              alt={user.firstName || "User"}
              className="w-7 h-7 rounded-full border border-border/50 object-cover"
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
        </button>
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

      <ProfileEditor open={profileOpen} onOpenChange={setProfileOpen} />
    </>
  );
}
