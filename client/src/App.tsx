import { Switch, Route } from "wouter";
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
import { VersionProvider } from "@/lib/version-context";
import { ThemeProvider } from "@/lib/theme-context";
import { LayoutProvider } from "@/lib/layout-context";
import { LanguageProvider } from "@/lib/language-context";
import { useLanguage } from "@/lib/i18n";
import { WelcomeDialog } from "@/components/welcome-dialog";
import { VerseOfTheDay } from "@/components/verse-of-the-day";
import { AnnouncementBanner } from "@/components/announcement-banner";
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
import CustomizePage from "@/pages/customize";
import CleanCheckPage from "@/pages/clean-check";
import MusicPage from "@/pages/music";
import DisciplesPage from "@/pages/disciples";
import PaulPage from "@/pages/paul";
import DavidPage from "@/pages/david";
import HistoryPage from "@/pages/history";
import AdminPage from "@/pages/admin";
import ClipStudioPage from "@/pages/clip-studio";
import MediaStudioPage from "@/pages/media-studio";

function Router() {
  return (
    <Switch>
      <Route path="/" component={ReadPage} />
      <Route path="/bible-ai" component={BibleAIPage} />
      <Route path="/search" component={SearchPage} />
      <Route path="/strongs" component={StrongsPage} />
      <Route path="/dictionary" component={DictionaryPage} />
      <Route path="/crudens" component={CrudensPage} />
      <Route path="/kings" component={KingsPage} />
      <Route path="/prophets" component={ProphetsPage} />
      <Route path="/maps" component={MapsPage} />
      <Route path="/feasts" component={FeastsPage} />
      <Route path="/laws" component={LawsPage} />
      <Route path="/lashawan-qadash" component={LashawanQadashPage} />
      <Route path="/name-translator" component={NameTranslatorPage} />
      <Route path="/translator" component={OriginalTranslatorPage} />
      <Route path="/yahawashi" component={YahawashiPage} />
      <Route path="/clean-check" component={CleanCheckPage} />
      <Route path="/disciples" component={DisciplesPage} />
      <Route path="/paul" component={PaulPage} />
      <Route path="/david" component={DavidPage} />
      <Route path="/history" component={HistoryPage} />
      <Route path="/music" component={MusicPage} />
      <Route path="/community" component={CommunityPage} />
      <Route path="/bookmarks" component={BookmarksPage} />
      <Route path="/notifications" component={NotificationsPage} />
      <Route path="/customize" component={CustomizePage} />
      <Route path="/admin" component={AdminPage} />
      <Route path="/clip-studio" component={ClipStudioPage} />
      <Route path="/media-studio" component={MediaStudioPage} />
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
  return null;
}

function EditModeProvider({ children }: { children: React.ReactNode }) {
  const state = useEditModeState();
  return <EditModeContext.Provider value={state}>{children}</EditModeContext.Provider>;
}

function App() {
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "4rem",
  };

  const { setMainRef } = useScrollMemory();
  usePageTracking();

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
      <ThemeProvider>
      <LayoutProvider>
      <VersionProvider>
      <TooltipProvider>
      <AudioPlayerProvider>
      <EditModeProvider>
        <SidebarProvider style={style as React.CSSProperties}>
          <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-primary/20 selection:text-primary">
            <AppSidebar />
            <div className="flex flex-col flex-1 min-w-0">
              <AppHeader setMainRef={setMainRef} />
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
        <VerseOfTheDay />
        <PushNotificationManager />
        <Toaster />
      </EditModeProvider>
      </AudioPlayerProvider>

      </TooltipProvider>
      </VersionProvider>
      </LayoutProvider>
      </ThemeProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
