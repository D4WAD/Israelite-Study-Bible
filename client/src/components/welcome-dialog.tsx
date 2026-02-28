import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Shield, BookOpen, Heart, AlertTriangle, Lock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const WELCOME_KEY_PREFIX = "isb-welcome-seen:";

export function WelcomeDialog() {
  const { user, isLoading } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isLoading || !user) return;
    const seen = localStorage.getItem(WELCOME_KEY_PREFIX + user.id);
    if (!seen) {
      const timer = setTimeout(() => setOpen(true), 600);
      return () => clearTimeout(timer);
    }
  }, [user, isLoading]);

  const handleClose = () => {
    if (user) {
      localStorage.setItem(WELCOME_KEY_PREFIX + user.id, "true");
    }
    setOpen(false);
  };

  if (!user) return null;

  const displayName = user.firstName || user.email?.split("@")[0] || "beloved";

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="max-w-md max-h-[85vh] overflow-y-auto" data-testid="welcome-dialog">
        <DialogHeader className="text-center pb-2">
          <div className="mx-auto w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            <BookOpen className="w-7 h-7 text-primary" />
          </div>
          <DialogTitle className="font-serif text-xl" data-testid="text-welcome-title">
            Shalom, {displayName}!
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome to the Israelite Study Bible
          </p>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="flex gap-3 p-3 rounded-lg bg-primary/5 border border-primary/10">
            <Heart className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground mb-1">Our Community Standards</p>
              <p className="text-muted-foreground leading-relaxed">
                This app is built for sincere Bible study and fellowship among the children of Israel. 
                We ask that all members treat one another with respect and keep discussions focused on 
                scripture and edification.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/10">
            <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground mb-1">Content That Will Be Flagged or Removed</p>
              <ul className="text-muted-foreground leading-relaxed space-y-1.5 list-disc list-inside">
                <li>Profanity, vulgar language, or obscene content</li>
                <li>Sexually explicit material or inappropriate imagery</li>
                <li>Harassment, bullying, or personal attacks on other members</li>
                <li>Spam, advertisements, or off-topic self-promotion</li>
                <li>Content that promotes violence or hatred</li>
              </ul>
              <p className="text-destructive/80 mt-2 font-medium text-xs">
                Violations are automatically detected and may result in content removal or 
                permanent loss of your account.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-3 rounded-lg bg-green-500/5 border border-green-500/10">
            <Lock className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground mb-1">Your Privacy Is Protected</p>
              <p className="text-muted-foreground leading-relaxed">
                Your personal information is kept secure and is never sold or shared with third parties. 
                Your study notes, highlights, and bookmarks are private to your account. 
                Only content you choose to share in the community is visible to others.
              </p>
            </div>
          </div>

          <div className="flex gap-3 p-3 rounded-lg bg-muted/50 border border-border/50">
            <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-muted-foreground leading-relaxed">
              By continuing, you agree to uphold these community standards. 
              We are glad to have you as part of this fellowship. 
              May your study be blessed and fruitful!
            </p>
          </div>
        </div>

        <Button
          data-testid="button-welcome-continue"
          onClick={handleClose}
          className="w-full mt-2 gap-2"
          size="lg"
        >
          <BookOpen className="w-4 h-4" />
          Begin Studying
        </Button>
      </DialogContent>
    </Dialog>
  );
}
