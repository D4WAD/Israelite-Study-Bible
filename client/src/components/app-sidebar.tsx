import { BookOpen, BookText, Search, Library, BookMarked } from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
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
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="p-4 border-b border-sidebar-border/50">
        <div className="flex items-center gap-2 px-2">
          <BookOpen className="w-6 h-6 text-sidebar-primary" />
          <span className="font-serif font-bold text-xl tracking-tight text-sidebar-foreground">
            Lumina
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
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
