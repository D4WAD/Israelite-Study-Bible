import { useVersion, type BibleVersion, ENGLISH_VERSIONS, SPANISH_VERSIONS } from "@/lib/version-context";
import { useLanguage } from "@/lib/i18n";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface VersionInfo { id: BibleVersion; name: string; desc: string }

const EN_VERSIONS: VersionInfo[] = [
  { id: "isb", name: "ISB Edition", desc: "Sacred names (Yahawah, Yahawashi)" },
  { id: "kjv", name: "KJV + Apocrypha", desc: "Clean King James Version" },
  { id: "lexicon", name: "Lexicon", desc: "Interlinear Hebrew / Greek" },
  { id: "nlt", name: "NLT", desc: "New Living Translation" },
  { id: "niv", name: "NIV", desc: "New International Version" },
  { id: "esv", name: "ESV", desc: "English Standard Version" },
  { id: "gnt", name: "Good News", desc: "Good News Translation" },
  { id: "ts2009", name: "TS2009", desc: "The Scriptures 2009 (Sacred Names)" },
];

const ES_VERSIONS: VersionInfo[] = [
  { id: "isb-es", name: "ISB Edición", desc: "Nombres sagrados (Yahawah, Yahawashi)" },
  { id: "rv1960", name: "RV1960", desc: "Reina-Valera 1960" },
  { id: "nvi-es", name: "NVI", desc: "Nueva Versión Internacional" },
  { id: "lbla", name: "LBLA", desc: "La Biblia de las Américas" },
];

const SHORT_LABELS: Record<BibleVersion, string> = {
  isb: "ISB",
  kjv: "KJV",
  lexicon: "LEX",
  nlt: "NLT",
  niv: "NIV",
  esv: "ESV",
  gnt: "GNT",
  ts2009: "TS09",
  "isb-es": "ISB",
  rv1960: "RV60",
  "nvi-es": "NVI",
  lbla: "LBLA",
};

export function VersionToggle() {
  const { version, setVersion } = useVersion();
  const { language } = useLanguage();

  const versions = language === "es" ? ES_VERSIONS : EN_VERSIONS;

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
        {versions.map((v) => (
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
