import type { ReactNode } from "react";
import { Link } from "wouter";
import { LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { usePremiumPanels } from "@/hooks/use-premium-panels";

export function PremiumPanelGate({
  panelId,
  children,
}: {
  panelId: string;
  children: ReactNode;
}) {
  const { language } = useLanguage();
  const { canAccessPanel, isPremiumPanel, isLoading } = usePremiumPanels();
  const es = language === "es";

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (isPremiumPanel(panelId) && !canAccessPanel(panelId)) {
    return (
      <div className="max-w-md mx-auto p-8 text-center space-y-4">
        <LockKeyhole className="w-12 h-12 mx-auto text-primary" />
        <h1 className="font-serif text-2xl font-bold" data-testid="text-premium-panel-locked">
          {es ? "Panel Premium" : "Premium Panel"}
        </h1>
        <p className="text-muted-foreground">
          {es
            ? "El administrador ha reservado este panel para miembros premium."
            : "The administrator has reserved this panel for premium members."}
        </p>
        <div className="flex justify-center gap-2">
          <Button asChild variant="outline">
            <Link href="/customize">{es ? "Configuración" : "Settings"}</Link>
          </Button>
          <Button onClick={() => { window.location.href = "/api/login"; }}>
            {es ? "Iniciar sesión" : "Sign in"}
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}