import { BookOpen, BookText, Search, Library, BookMarked, ScrollText, Crown, Scroll, Globe, CalendarDays, Languages, Scale, PenLine, Users, Shield, Bell, Bookmark, Sparkles } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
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
} from "@/components/ui/sidebar";

const items = [
  { title: "Read Bible", url: "/", icon: BookOpen },
  { title: "Search", url: "/search", icon: Search },
  { title: "Strong's Concordance", url: "/strongs", icon: BookText },
  { title: "Dictionary", url: "/dictionary", icon: Library },
  { title: "Cruden's Concordance", url: "/crudens", icon: BookMarked },
  { title: "Kings of Yasharahla/Ephraim (Ahparyam) & Judah (Yahawadah)", url: "/kings", icon: Crown },
  { title: "Prophets of Scripture", url: "/prophets", icon: Scroll },
  { title: "Biblical Maps", url: "/maps", icon: Globe },
  { title: "Feast Days", url: "/feasts", icon: CalendarDays },
  { title: "Laws of Moses", url: "/laws", icon: Scale },
  { title: "Yahawashi", url: "/yahawashi", icon: Sparkles },
  { title: "Learn Lashawan Qadash", url: "/lashawan-qadash", icon: Languages },
  { title: "Name Translator", url: "/name-translator", icon: PenLine },
  { title: "Bookmarks", url: "/bookmarks", icon: Bookmark },
  { title: "Community", url: "/community", icon: Users },
  { title: "Notifications", url: "/notifications", icon: Bell },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="p-4 border-b border-sidebar-border/50">
        <div className="flex items-center gap-2 px-2">
          <BookOpen className="w-6 h-6 text-sidebar-primary" />
          <span className="font-serif font-bold text-xl tracking-tight text-sidebar-foreground">
            Israelite Study Bible
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="font-sans text-xs uppercase tracking-wider text-sidebar-foreground/60 mt-4">
            Navigation
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = location === item.url || (item.url !== "/" && location.startsWith(item.url));
                return (
                  <SidebarMenuItem key={item.title}>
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
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
              {user?.isAdmin && (
                <SidebarMenuItem>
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
                      <span>Admin Panel</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/50 p-4">
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-sidebar-foreground/50">
            <ScrollText className="w-3 h-3" />
            <span className="text-[10px] font-sans font-semibold uppercase tracking-widest">
              Textual Sources
            </span>
          </div>
          <div className="space-y-1.5 pl-0.5">
            <div className="flex items-start gap-2">
              <span className="text-[10px] font-sans font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wide leading-tight min-w-[24px]">OT</span>
              <div>
                <p className="text-[10px] font-sans text-sidebar-foreground/70 leading-tight font-medium">Masoretic Text</p>
                <p className="text-[10px] font-sans text-sidebar-foreground/40 leading-tight">Confirmed by Dead Sea Scrolls</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[10px] font-sans font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wide leading-tight min-w-[24px]">APO</span>
              <div>
                <p className="text-[10px] font-sans text-sidebar-foreground/70 leading-tight font-medium">Septuagint (LXX)</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-[10px] font-sans font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wide leading-tight min-w-[24px]">NT</span>
              <div>
                <p className="text-[10px] font-sans text-sidebar-foreground/70 leading-tight font-medium">Textus Receptus</p>
              </div>
            </div>
          </div>
          <p className="text-[9px] font-sans text-sidebar-foreground/30 leading-tight pt-0.5">
            Israelite Study Bible
          </p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
