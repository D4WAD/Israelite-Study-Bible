import { Switch, Route, useLocation, Router as WouterRouter } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { TextSizeControl } from "@/components/text-size-control";
import { VersionToggle } from "@/components/version-toggle";
import { UserMenu } from "@/components/user-menu";
import { NotificationBell } from "@/components/notification-bell";
import { BottomNav } from "@/components/bottom-nav";
import { useScrollMemory } from "@/hooks/use-scroll-memory";
import { usePageTracking } from "@/hooks/use-page-tracking";
import { usePushNotifications } from "@/hooks/use-push-notifications";
import { useStudyTimezoneRegistration } from "@/hooks/use-study-plan";
import { VersionProvider } from "@/lib/version-context";
import { ThemeProvider } from "@/lib/theme-context";
import { LayoutProvider } from "@/lib/layout-context";
import { LanguageProvider } from "@/lib/language-context";
import { useLanguage } from "@/lib/i18n";
import { WelcomeDialog } from "@/components/welcome-dialog";
import { VerseOfTheDay } from "@/components/verse-of-the-day";
import { AnnouncementBanner } from "@/components/announcement-banner";
import { OfflineStatus } from "@/components/offline-status";
import { NowPlayingBar } from "@/components/now-playing-bar";
import { AudioPlayerProvider } from "@/lib/audio-player-context";
import { EditModeContext, useEditModeState } from "@/hooks/use-page-content";
import NotFound from "@/pages/not-found";

// Pages
import ReadPage from "@/pages/read";
import SearchPage from "@/pages/search";
import StrongsPage from "@/pages/strongs";
import DictionaryPage from "@/pages/dictionary";
import CrudensPage from "@/pages/crudens";
import KingsPage from "@/pages/kings";
import ProphetsPage from "@/pages/prophets";
import MapsPage from "@/pages/maps";
import FeastsPage from "@/pages/feasts";
import LawsPage from "@/pages/laws";
import LashawanQadashPage from "@/pages/lashawan-qadash";
import NameTranslatorPage from "@/pages/name-translator";
import OriginalTranslatorPage from "@/pages/original-translator";
import YahawashiPage from "@/pages/yahawashi";
import BibleAIPage from "@/pages/bible-ai";
import CommunityPage from "@/pages/community";
import BookmarksPage from "@/pages/bookmarks";
import NotificationsPage from "@/pages/notifications";
import StudyPlanPage from "@/pages/study-plan";
import StudyProgressPage from "@/pages/study-progress";
import AccountDeletedPage from "@/pages/account-deleted";
import PremiumPage from "@/pages/premium";
import CustomizePage from "@/pages/customize";
import OfflineLibraryPage from "@/pages/offline-library";
import CleanCheckPage from "@/pages/clean-check";
import MusicPage from "@/pages/music";
import DisciplesPage from "@/pages/disciples";
import PaulPage from "@/pages/paul";
import DavidPage from "@/pages/david";
import HistoryPage from "@/pages/history";
import AdminPage from "@/pages/admin";
import ClipStudioPage from "@/pages/clip-studio";
import MediaStudioPage from "@/pages/media-studio";
import { PremiumPanelGate } from "@/components/premium-panel-gate";
import LegalPage from "@/pages/legal";

function withPanelAccess(panelId: string, Page: React.ComponentType) {
  return function PanelAccessRoute() {
    return (
      <PremiumPanelGate panelId={panelId}>
        <Page />
      </PremiumPanelGate>
    );
  };
}

const ReadPanel = withPanelAccess("read", ReadPage);
const BibleAIPanel = BibleAIPage;
const SearchPanel = withPanelAccess("search", SearchPage);
const StrongsPanel = withPanelAccess("strongs", StrongsPage);
const DictionaryPanel = withPanelAccess("dictionary", DictionaryPage);
const CrudensPanel = withPanelAccess("crudens", CrudensPage);
const KingsPanel = withPanelAccess("kings", KingsPage);
const ProphetsPanel = withPanelAccess("prophets", ProphetsPage);
const MapsPanel = withPanelAccess("maps", MapsPage);
const FeastsPanel = withPanelAccess("feasts", FeastsPage);
const LawsPanel = withPanelAccess("laws", LawsPage);
const LashawanPanel = withPanelAccess("lashawan", LashawanQadashPage);
const NameTranslatorPanel = withPanelAccess("translator", NameTranslatorPage);
const OriginalTranslatorPanel = withPanelAccess("original-translator", OriginalTranslatorPage);
const YahawashiPanel = withPanelAccess("yahawashi", YahawashiPage);
const CleanCheckPanel = withPanelAccess("clean-check", CleanCheckPage);
const DisciplesPanel = withPanelAccess("disciples", DisciplesPage);
const PaulPanel = withPanelAccess("paul", PaulPage);
const DavidPanel = withPanelAccess("david", DavidPage);
const HistoryPanel = withPanelAccess("history", HistoryPage);
const MusicPanel = withPanelAccess("music", MusicPage);
const CommunityPanel = withPanelAccess("community", CommunityPage);
const BookmarksPanel = withPanelAccess("bookmarks", BookmarksPage);
const NotificationsPanel = withPanelAccess("notifications", NotificationsPage);
const ClipStudioPanel = withPanelAccess("clip-studio", ClipStudioPage);
const MediaStudioPanel = withPanelAccess("media-studio", MediaStudioPage);

function Router() {
  return (
    <Switch>
      <Route path="/" component={ReadPanel} />
      <Route path="/premium" component={PremiumPage} />
      <Route path="/bible-ai" component={BibleAIPanel} />
      <Route path="/search" component={SearchPanel} />
      <Route path="/strongs" component={StrongsPanel} />
      <Route path="/dictionary" component={DictionaryPanel} />
      <Route path="/crudens" component={CrudensPanel} />
      <Route path="/kings" component={KingsPanel} />
      <Route path="/prophets" component={ProphetsPanel} />
      <Route path="/maps" component={MapsPanel} />
      <Route path="/feasts" component={FeastsPanel} />
      <Route path="/laws" component={LawsPanel} />
      <Route path="/lashawan-qadash" component={LashawanPanel} />
      <Route path="/name-translator" component={NameTranslatorPanel} />
      <Route path="/translator" component={OriginalTranslatorPanel} />
      <Route path="/yahawashi" component={YahawashiPanel} />
      <Route path="/clean-check" component={CleanCheckPanel} />
      <Route path="/disciples" component={DisciplesPanel} />
      <Route path="/paul" component={PaulPanel} />
      <Route path="/david" component={DavidPanel} />
      <Route path="/history" component={HistoryPanel} />
      <Route path="/music" component={MusicPanel} />
      <Route path="/community" component={CommunityPanel} />
      <Route path="/bookmarks" component={BookmarksPanel} />
      <Route path="/notifications" component={NotificationsPanel} />
      <Route path="/study-plan" component={StudyPlanPage} />
      <Route path="/study-progress" component={StudyProgressPage} />
      <Route path="/account-deleted" component={AccountDeletedPage} />
      <Route path="/customize" component={CustomizePage} />
      <Route path="/offline-library" component={OfflineLibraryPage} />
      <Route path="/admin" component={AdminPage} />
      <Route path="/clip-studio" component={ClipStudioPanel} />
      <Route path="/media-studio" component={MediaStudioPanel} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppHeader({ setMainRef }: { setMainRef: (el: HTMLElement | null) => void }) {
  const { t } = useLanguage();
  return (
    <header className="flex items-center justify-between p-3 border-b border-border/40 bg-card/50 backdrop-blur-sm z-20 sticky top-0">
      <div className="flex items-center gap-4">
        <SidebarTrigger 
          className="text-muted-foreground hover:text-foreground hover:bg-accent transition-colors rounded-lg" 
        />
        <div className="md:hidden font-serif font-bold text-lg text-primary">
          {t.app.title}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <VersionToggle />
        <TextSizeControl />
        <ThemeToggle />
        <NotificationBell />
        <UserMenu />
      </div>
    </header>
  );
}

function PushNotificationManager() {
  usePushNotifications();
  useStudyTimezoneRegistration();
  return null;
}

function EditModeProvider({ children }: { children: React.ReactNode }) {
  const state = useEditModeState();
  return <EditModeContext.Provider value={state}>{children}</EditModeContext.Provider>;
}

function MainApp() {
  const [location] = useLocation();
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "4rem",
  };

  const { setMainRef } = useScrollMemory();
  usePageTracking();

  return (
      <AudioPlayerProvider>
      <EditModeProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/20 selection:text-primary">
            <AppSidebar />
            <div className="flex flex-col flex-1 min-w-0">
              <AppHeader setMainRef={setMainRef} />
              <OfflineStatus />
              <AnnouncementBanner />
              <main ref={setMainRef} className="flex-1 overflow-x-hidden overflow-y-auto relative bg-background pb-5 md:pb-0">
                <Router />
              </main>
            </div>
          </div>
          <NowPlayingBar />
          <BottomNav />
        </SidebarProvider>
        <WelcomeDialog />
        {location !== "/account-deleted" && <VerseOfTheDay />}
        <PushNotificationManager />
        <Toaster />
      </EditModeProvider>
      </AudioPlayerProvider>
  );
}

function AppContent() {
  const [location] = useLocation();

  if (location === "/privacy") {
    return <LegalPage documentId="privacy" />;
  }
  if (location === "/terms") {
    return <LegalPage documentId="terms" />;
  }

  return <MainApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
      <ThemeProvider>
      <LayoutProvider>
      <VersionProvider>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppContent />
        </WouterRouter>
      </TooltipProvider>
      </VersionProvider>
      </LayoutProvider>
      </ThemeProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
