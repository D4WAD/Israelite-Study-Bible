import { useVersion } from "@/lib/version-context";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function VersionToggle() {
  const { version, setVersion } = useVersion();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 text-xs font-sans"
          data-testid="button-version-toggle"
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{version === "isb" ? "ISB" : "KJV"}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem
          onClick={() => setVersion("isb")}
          className={version === "isb" ? "bg-accent font-semibold" : ""}
          data-testid="menu-version-isb"
        >
          <div className="flex flex-col">
            <span className="font-sans text-sm">ISB Edition</span>
            <span className="text-xs text-muted-foreground">Sacred names (Yahawah, Yahawashi)</span>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => setVersion("kjv")}
          className={version === "kjv" ? "bg-accent font-semibold" : ""}
          data-testid="menu-version-kjv"
        >
          <div className="flex flex-col">
            <span className="font-sans text-sm">KJV with Apocrypha</span>
            <span className="text-xs text-muted-foreground">Original King James Version text</span>
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
