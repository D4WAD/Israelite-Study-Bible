import { useState } from "react";
import { useLayout, ALL_PANELS, type PanelDef } from "@/lib/layout-context";
import { ChevronUp, ChevronDown, Eye, EyeOff, RotateCcw, Grip, Settings2, Lock, HelpCircle, Save, Globe, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import AppGuide from "@/components/app-guide";
import { useLanguage } from "@/lib/i18n";
import { useVersion, type SacredNameStyle } from "@/lib/version-context";

export default function CustomizePage() {
  const { order, hidden, moveUp, moveDown, toggleVisibility, resetLayout, isDefault } = useLayout();
  const [tab, setTab] = useState<"guide" | "layout">("guide");
  const { user } = useAuth();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const { t, language, setLanguage } = useLanguage();
  const { sacredNameStyle, setSacredNameStyle } = useVersion();
  const isEs = language === "es";

  const toggleLanguage = () => {
    setLanguage(isEs ? "en" : "es");
  };

  const saveAsDefault = async () => {
    setSaving(true);
    try {
      await apiRequest("POST", "/api/admin/default-layout", {
        order,
        hidden: Array.from(hidden),
      });
      toast({ title: t.customize.defaultSaved });
    } catch {
      toast({ title: t.customize.defaultFailed, variant: "destructive" });
    }
    setSaving(false);
  };

  const orderedPanels = order
    .map((id) => ALL_PANELS.find((p) => p.id === id))
    .filter((p): p is PanelDef => p !== undefined);

  return (
    <div className="max-w-2xl mx-auto p-5 md:p-10 space-y-6">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mx-auto">
          <Settings2 className="w-8 h-8 text-primary" />
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-foreground tracking-tight" data-testid="text-customize-title">
          {t.customize.title}
        </h1>
        <p className="font-sans text-sm text-muted-foreground max-w-md mx-auto">
          {t.customize.subtitle}
        </p>
      </div>

      <div className="space-y-3">
        <button
          data-testid="button-toggle-language"
          onClick={toggleLanguage}
          className="w-full flex items-center justify-center gap-3 py-3 px-4 rounded-xl border border-primary/30 bg-primary/5 hover:bg-primary/10 transition-colors"
        >
          <Globe className="w-5 h-5 text-primary" />
          <span className="font-sans text-sm font-semibold text-foreground">
            English / En Español
          </span>
          <span className="ml-auto text-xs font-sans font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
            {isEs ? "ES" : "EN"}
          </span>
        </button>

        <div className="rounded-xl border border-border bg-card p-4 space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-primary" />
            <span className="font-sans text-sm font-semibold text-foreground">
              {isEs ? "Nombres Sagrados" : "Sacred Names"}
            </span>
          </div>
          <p className="text-xs text-muted-foreground font-sans">
            {isEs
              ? "Elige el estilo de nombres sagrados usado en las versiones ISB"
              : "Choose the sacred name style used in ISB versions"}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              data-testid="button-name-yahawah"
              onClick={() => setSacredNameStyle("yahawah")}
              className={cn(
                "py-3 px-3 rounded-lg border text-center transition-all",
                sacredNameStyle === "yahawah"
                  ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                  : "border-border hover:border-primary/40"
              )}
            >
              <div className="font-serif text-sm font-bold text-foreground">Yahawah</div>
              <div className="font-serif text-xs text-muted-foreground mt-0.5">& Yahawashi</div>
            </button>
            <button
              data-testid="button-name-yahuah"
              onClick={() => setSacredNameStyle("yahuah")}
              className={cn(
                "py-3 px-3 rounded-lg border text-center transition-all",
                sacredNameStyle === "yahuah"
                  ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                  : "border-border hover:border-primary/40"
              )}
            >
              <div className="font-serif text-sm font-bold text-foreground">Yahuah</div>
              <div className="font-serif text-xs text-muted-foreground mt-0.5">& Yahusha</div>
            </button>
          </div>
        </div>
      </div>

      <div className="flex gap-1 p-1 bg-muted/50 rounded-lg">
        <button
          data-testid="button-tab-guide"
          onClick={() => setTab("guide")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
            tab === "guide" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <HelpCircle className="w-4 h-4" />
          {t.customize.appGuide}
        </button>
        <button
          data-testid="button-tab-layout"
          onClick={() => setTab("layout")}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm font-medium transition-colors",
            tab === "layout" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Settings2 className="w-4 h-4" />
          {t.customize.layout}
        </button>
      </div>

      {tab === "guide" ? (
        <AppGuide />
      ) : (
        <>
          <div className="flex justify-center gap-2 flex-wrap">
            {!isDefault && (
              <Button
                data-testid="button-reset-layout"
                variant="outline"
                size="sm"
                onClick={resetLayout}
                className="gap-2 text-muted-foreground"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.customize.resetDefault}
              </Button>
            )}
            {user?.isAdmin && (
              <Button
                data-testid="button-save-default"
                variant="default"
                size="sm"
                onClick={saveAsDefault}
                disabled={saving}
                className="gap-2"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? t.customize.saving : t.customize.setDefaultAll}
              </Button>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-2 mb-2">
              <p className="text-xs font-sans font-bold uppercase tracking-wider text-muted-foreground">
                {t.customize.navPanels}
              </p>
              <p className="text-xs font-sans text-muted-foreground">
                {order.length - hidden.size} {t.customize.of} {order.length} {t.customize.visible}
              </p>
            </div>

            {orderedPanels.map((panel, idx) => {
              const isHidden = hidden.has(panel.id);
              const Icon = panel.icon;
              const isFirst = idx === 0;
              const isLast = idx === orderedPanels.length - 1;

              return (
                <div
                  key={panel.id}
                  data-testid={`panel-item-${panel.id}`}
                  className={cn(
                    "flex items-center gap-3 p-3 rounded-lg border transition-all",
                    isHidden
                      ? "border-border/30 bg-muted/30 opacity-60"
                      : "border-border/50 bg-card",
                    panel.fixed && "border-primary/20 bg-primary/5"
                  )}
                >
                  <div className="flex-shrink-0 text-muted-foreground/40">
                    {panel.fixed ? (
                      <Lock className="w-4 h-4 text-primary/50" />
                    ) : (
                      <Grip className="w-4 h-4" />
                    )}
                  </div>

                  <div className={cn(
                    "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0",
                    isHidden ? "bg-muted" : "bg-primary/10"
                  )}>
                    <Icon className={cn("w-4 h-4", isHidden ? "text-muted-foreground" : "text-primary")} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      "font-sans text-sm font-medium truncate",
                      isHidden ? "text-muted-foreground line-through" : "text-foreground"
                    )} data-testid={`text-panel-title-${panel.id}`}>
                      {(t.panelTitles as any)[panel.id] || panel.title}
                    </p>
                    {panel.fixed && (
                      <p className="text-[10px] font-sans text-primary/60">{t.customize.alwaysVisible}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 flex-shrink-0">
                    {!panel.fixed && (
                      <>
                        <Button
                          data-testid={`button-move-up-${panel.id}`}
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          onClick={() => moveUp(panel.id)}
                          disabled={isFirst || orderedPanels[idx - 1]?.fixed}
                        >
                          <ChevronUp className="w-4 h-4" />
                        </Button>
                        <Button
                          data-testid={`button-move-down-${panel.id}`}
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          onClick={() => moveDown(panel.id)}
                          disabled={isLast || orderedPanels[idx + 1]?.fixed}
                        >
                          <ChevronDown className="w-4 h-4" />
                        </Button>
                        <Button
                          data-testid={`button-toggle-${panel.id}`}
                          variant="ghost"
                          size="icon"
                          className={cn(
                            "h-7 w-7",
                            isHidden ? "text-muted-foreground hover:text-foreground" : "text-primary hover:text-primary/80"
                          )}
                          onClick={() => toggleVisibility(panel.id)}
                        >
                          {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center pt-2">
            <p className="text-xs font-sans text-muted-foreground/60">
              {t.customize.changesSaved}
            </p>
          </div>
        </>
      )}
    </div>
  );
}
