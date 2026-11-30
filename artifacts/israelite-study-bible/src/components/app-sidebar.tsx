import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useLayout } from "@/lib/layout-context";
import { useLanguage } from "@/lib/i18n";
import { BookOpen, ScrollText, Shield, Settings2, Film, Palette, FileText } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useCallback } from "react";
import { usePremiumPanels } from "@/hooks/use-premium-panels";

const PANEL_TITLE_KEYS: Record<string, string> = {
  read: "readBible",
  "study-plan": "studyPlan",
  "bible-ai": "bibleAI",
  search: "search",
  strongs: "strongs",
  dictionary: "dictionary",
  crudens: "crudens",
  kings: "kings",
  prophets: "prophets",
  maps: "maps",
  feasts: "feasts",
  laws: "laws",
  yahawashi: "yahawashi",
  lashawan: "lashawan",
  disciples: "disciples",
  paul: "paul",
  david: "david",
  history: "history",
  translator: "translator",
  bookmarks: "bookmarks",
  "clean-check": "cleanCheck",
  music: "music",
  community: "community",
  notifications: "notifications",
};

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const { panels } = useLayout();
  const { setOpenMobile } = useSidebar();
  const { t, language } = useLanguage();
  const { canAccessPanel } = usePremiumPanels();

  const handleLinkClick = useCallback(() => {
    setOpenMobile(false);
  }, [setOpenMobile]);

  const getPanelTitle = useCallback((panel: { id: string; title: string }) => {
    if (panel.id === "study-progress") return language === "es" ? "Progreso del estudio" : "Bible Study Progress";
    if (panel.id === "study-plan") return language === "es" ? "Plan de estudio bíblico" : "Bible Study Plan";
    const key = PANEL_TITLE_KEYS[panel.id];
    return key ? (t.nav as Record<string, string>)[key] || panel.title : panel.title;
  }, [t, language]);

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="p-4 border-b border-sidebar-border/50">
        <div className="flex items-center gap-2 px-2">
          <BookOpen className="w-6 h-6 text-sidebar-primary" />
          <span className="font-serif font-bold text-xl tracking-tight text-sidebar-foreground">
            {t.app.title}
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="font-sans text-xs uppercase tracking-wider text-sidebar-foreground/60 mt-4">
            {t.nav.navigation}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {panels.filter((item) => canAccessPanel(item.id)).map((item) => {
                const isActive = location === item.url || (item.url !== "/" && location.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.id} onClick={handleLinkClick}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={`
                        font-sans transition-all duration-200
                        ${isActive ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium' : 'hover:bg-sidebar-accent'}
                      `}
                    >
                      <Link href={item.url} className="flex items-center gap-3 py-2">
                        <item.icon className="w-4 h-4" />
                        <span>{getPanelTitle(item)}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              <SidebarMenuItem onClick={handleLinkClick}>
                <SidebarMenuButton
                  asChild
                  isActive={location === "/customize"}
                  className={`
                    font-sans transition-all duration-200
                    ${location === "/customize" ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium' : 'hover:bg-sidebar-accent'}
                  `}
                >
                  <Link href="/customize" className="flex items-center gap-3 py-2">
                    <Settings2 className="w-4 h-4" />
                    <span>{t.nav.settings}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              {canAccessPanel("clip-studio") && (
                <SidebarMenuItem onClick={handleLinkClick}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === "/clip-studio"}
                    className={`
                      font-sans transition-all duration-200
                      ${location === "/clip-studio" ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium' : 'hover:bg-sidebar-accent'}
                    `}
                  >
                    <Link href="/clip-studio" className="flex items-center gap-3 py-2" data-testid="link-clip-studio">
                      <Film className="w-4 h-4" />
                      <span>{(t.nav as Record<string, string>).clipStudio || "Clip Studio"}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              {canAccessPanel("media-studio") && (
                <SidebarMenuItem onClick={handleLinkClick}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === "/media-studio"}
                    className={`
                      font-sans transition-all duration-200
                      ${location === "/media-studio" ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium' : 'hover:bg-sidebar-accent'}
                    `}
                  >
                    <Link href="/media-studio" className="flex items-center gap-3 py-2" data-testid="link-media-studio">
                      <Palette className="w-4 h-4" />
                      <span>{(t.nav as Record<string, string>).mediaStudio || "Media Studio"}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              {user?.isAdmin && (
                <SidebarMenuItem onClick={handleLinkClick}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === "/admin"}
                    className={`
                      font-sans transition-all duration-200
                      ${location === "/admin" ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium' : 'hover:bg-sidebar-accent'}
                    `}
                  >
                    <Link href="/admin" className="flex items-center gap-3 py-2">
                      <Shield className="w-4 h-4" />
                      <span>{t.nav.adminPanel}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/50 p-4">
        <Link href="/premium" onClick={handleLinkClick} data-testid="link-premium"
          className="block rounded-md px-2 py-2 text-sm font-semibold text-sidebar-foreground hover:bg-sidebar-accent">
          {language === "es" ? "Acceso Premium" : "Premium Access"}
        </Link>
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-sidebar-foreground/50">
            <ScrollText className="w-3 h-3" />
            <span className="text-[10px] font-sans font-semibold uppercase tracking-widest">
              {t.sidebar.textualSources}
            </span>
          </div>
          <div className="space-y-1.5 pl-0.5">
            <div className="flex items-start gap-2">
              <span className="text-[10px] font-sans font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wide leading-tight min-w-[24px]">OT</span>
              <div>
                <p className="text-[10px] font-sans text-sidebar-foreground/70 leading-tight font-medium">{t.sidebar.masoretic}</p>
                <p className="text-[10px] font-sans text-sidebar-foreground/40 leading-tight">{t.sidebar.confirmedDSS}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[10px] font-sans font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide leading-tight min-w-[24px]">APO</span>
              <div>
                <p className="text-[10px] font-sans text-sidebar-foreground/70 leading-tight font-medium">{t.sidebar.septuagint}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[10px] font-sans font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide leading-tight min-w-[24px]">NT</span>
              <div>
                <p className="text-[10px] font-sans text-sidebar-foreground/70 leading-tight font-medium">{t.sidebar.textusReceptus}</p>
              </div>
            </div>
          </div>
          <p className="text-[9px] font-sans text-sidebar-foreground/30 leading-tight pt-0.5">
            {t.app.title}
          </p>
          <nav className="flex flex-wrap gap-x-4 gap-y-1 border-t border-sidebar-border/50 pt-2" aria-label="Legal documents">
            <Link
              href="/privacy"
              onClick={handleLinkClick}
              className="inline-flex items-center gap-1.5 text-[11px] font-sans text-sidebar-foreground/65 transition-colors hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring rounded-sm"
            >
              <FileText className="h-3 w-3" aria-hidden="true" />
              <span>Privacy Policy</span>
            </Link>
            <Link
              href="/terms"
              onClick={handleLinkClick}
              className="inline-flex items-center gap-1.5 text-[11px] font-sans text-sidebar-foreground/65 transition-colors hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring rounded-sm"
            >
              <FileText className="h-3 w-3" aria-hidden="true" />
              <span>Terms of Service</span>
            </Link>
          </nav>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
