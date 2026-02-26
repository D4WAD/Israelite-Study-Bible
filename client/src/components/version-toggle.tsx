import { useVersion, type BibleVersion } from "@/lib/version-context";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const VERSIONS: { id: BibleVersion; name: string; desc: string }[] = [
  { id: "isb", name: "ISB Edition", desc: "Sacred names (Yahawah, Yahawashi)" },
  { id: "kjv", name: "KJV + Apocrypha", desc: "Clean King James Version" },
  { id: "nlt", name: "NLT", desc: "New Living Translation" },
  { id: "niv", name: "NIV", desc: "New International Version" },
  { id: "esv", name: "ESV", desc: "English Standard Version" },
  { id: "gnt", name: "Good News", desc: "Good News Translation" },
];

const SHORT_LABELS: Record<BibleVersion, string> = {
  isb: "ISB",
  kjv: "KJV",
  nlt: "NLT",
  niv: "NIV",
  esv: "ESV",
  gnt: "GNT",
};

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
          <span className="hidden sm:inline">{SHORT_LABELS[version]}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {VERSIONS.map((v) => (
          <DropdownMenuItem
            key={v.id}
            onClick={() => setVersion(v.id)}
            className={version === v.id ? "bg-accent font-semibold" : ""}
            data-testid={`menu-version-${v.id}`}
          >
            <div className="flex flex-col">
              <span className="font-sans text-sm">{v.name}</span>
              <span className="text-xs text-muted-foreground">{v.desc}</span>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
