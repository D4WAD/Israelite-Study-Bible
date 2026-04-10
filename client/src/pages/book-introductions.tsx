import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useBooks } from "@/hooks/use-bible";
import { useVersion } from "@/lib/version-context";
import { useLanguage } from "@/lib/i18n";
import { useLocation } from "wouter";
import { BookOpen, ChevronDown, ChevronRight, ArrowRight } from "lucide-react";
import type { BookWithChapterCount } from "@shared/schema";

function applyIntroSacredNames(text: string): string {
  return text
    .replace(/\bthe Messiah\b/g, "Yahawashi the Messiah")
    .replace(/\bthe Son of God\b/g, "the Son of the Most High")
    .replace(/\bJesus\b/g, "Yahawashi")
    .replace(/\bChrist\b/g, "the Messiah")
    .replace(/\bIsrael\b/g, "Yasharahla")
    .replace(/\bIsraelites\b/g, "Yasharahlites")
    .replace(/\bthe LORD\b/g, "Yahawah")
    .replace(/\bthe Lord\b/g, "Yahawah")
    .replace(/\bGod's\b/g, "the Most High's")
    .replace(/\bGod\b/g, "the Most High")
    .replace(/\bJerusalem\b/g, "Yarawasalam")
    .replace(/\bSolomon\b/g, "Shalamah")
    .replace(/\bMoses\b/g, "Mashah")
    .replace(/\bAbraham\b/g, "Abaraham")
    .replace(/\bIsaac\b/g, "Yashaaq")
    .replace(/\bJacob\b/g, "Ya'aqab")
    .replace(/\bJoshua\b/g, "Yahawashi")
    .replace(/\bDavid\b/g, "Dawad")
    .replace(/\bAaron\b/g, "Aharan")
    .replace(/\bJoseph\b/g, "Yashaph")
    .replace(/\bNoah\b/g, "Nawach")
    .replace(/\bEli\b(?!jah|sha)/g, "Aly")
    .replace(/\bElijah\b/g, "Alayah")
    .replace(/\bElisha\b/g, "Alayhasha")
    .replace(/\bSamuel\b/g, "Shamawal")
    .replace(/\bSamson\b/g, "Shamashawan")
    .replace(/\bJudah\b/g, "Yahawadah")
    .replace(/\bPaul\b/g, "Sha'awal")
    .replace(/\bPeter\b/g, "Kapah")
    .replace(/\bJohn\b/g, "Yahawchanan")
    .replace(/\bJames\b/g, "Ya'aqab")
    .replace(/\bLuke\b/g, "Luwqas")
    .replace(/\bMark\b/g, "Marqus")
    .replace(/\bSaul\b/g, "Sha'awal")
    .replace(/\bJeremiah\b/g, "Yaramayah")
    .replace(/\bIsaiah\b/g, "Yashayah")
    .replace(/\bEzekiel\b/g, "Yachazaqal")
    .replace(/\bDaniel\b/g, "Danaya'al")
    .replace(/\bHosea\b/g, "Hawasha")
    .replace(/\bJoel\b/g, "Ya'al")
    .replace(/\bAmos\b/g, "Amas")
    .replace(/\bObadiah\b/g, "Abadyah")
    .replace(/\bJonah\b/g, "Yawnah")
    .replace(/\bMicah\b/g, "Maykayah")
    .replace(/\bNahum\b/g, "Nachawam")
    .replace(/\bHabakkuk\b/g, "Chabaaqaq")
    .replace(/\bZephaniah\b/g, "Tsaphanyah")
    .replace(/\bHaggai\b/g, "Chagy")
    .replace(/\bZechariah\b/g, "Zakaryah")
    .replace(/\bMalachi\b/g, "Malaky")
    .replace(/\bNebuchadnezzar\b/g, "Nabakadanatsar")
    .replace(/\bTimothy\b/g, "Taymathawas")
    .replace(/\bTitus\b/g, "Taytas")
    .replace(/\bPhilemon\b/g, "Paylamawn")
    .replace(/\bJude\b/g, "Yahawadah")
    .replace(/\bthe Promised Land\b/g, "the Promised Land");
}

function BookIntroCard({ book, version, isSpanish, onNavigate }: {
  book: BookWithChapterCount;
  version: string;
  isSpanish: boolean;
  onNavigate: (bookId: number) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const { data: intro, isLoading } = useQuery<{ introduction: string } | null>({
    queryKey: ['/api/books', book.id, 'introduction'],
    queryFn: async () => {
      const res = await fetch(`/api/books/${book.id}/introduction`);
      if (res.status === 404) return null;
      if (!res.ok) return null;
      return res.json();
    },
    enabled: expanded,
    staleTime: Infinity,
  });

  const displayText = useMemo(() => {
    if (!intro?.introduction) return "";
    if (version === "isb" || version === "isb-es") {
      return applyIntroSacredNames(intro.introduction);
    }
    return intro.introduction;
  }, [intro, version]);

  const bookName = book.name;

  return (
    <div className="border border-border/60 rounded-lg overflow-hidden bg-card" data-testid={`intro-card-${book.id}`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-accent/50 transition-colors"
        data-testid={`button-toggle-intro-${book.id}`}
      >
        {expanded ? (
          <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
        ) : (
          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
        )}
        <span className="font-serif font-semibold text-foreground">{bookName}</span>
        <span className="text-xs font-sans text-muted-foreground ml-auto">
          {book.chapterCount} {book.chapterCount === 1 ? (isSpanish ? "capítulo" : "chapter") : (isSpanish ? "capítulos" : "chapters")}
        </span>
      </button>
      {expanded && (
        <div className="px-4 pb-4 border-t border-border/40">
          {isLoading ? (
            <div className="py-4 text-center text-sm text-muted-foreground animate-pulse">
              {isSpanish ? "Cargando..." : "Loading..."}
            </div>
          ) : displayText ? (
            <div className="pt-3 space-y-3">
              <p className="text-sm leading-relaxed text-foreground/80 italic font-serif" data-testid={`text-intro-${book.id}`}>
                {displayText}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-sans text-muted-foreground">
                  {isSpanish ? "Adaptado de los argumentos de la Biblia King James de 1611" : "Adapted from the 1611 King James Bible arguments"}
                </p>
                <button
                  onClick={(e) => { e.stopPropagation(); onNavigate(book.id); }}
                  className="inline-flex items-center gap-1 text-xs font-sans text-primary hover:underline"
                  data-testid={`link-read-${book.id}`}
                >
                  {isSpanish ? "Leer" : "Read"} <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          ) : (
            <p className="py-3 text-sm text-muted-foreground italic">
              {isSpanish ? "No hay introducción disponible para este libro." : "No introduction available for this book."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function BookIntroductionsPage() {
  const { data: allBooks, isLoading: booksLoading } = useBooks();
  const { version, isSpanish } = useVersion();
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [filter, setFilter] = useState<"all" | "ot" | "nt">("all");

  const filteredBooks = useMemo(() => {
    if (!allBooks) return [];
    return allBooks.filter(b => {
      if (filter === "ot") return b.testament === "OT";
      if (filter === "nt") return b.testament === "NT";
      return b.testament === "OT" || b.testament === "NT";
    });
  }, [allBooks, filter]);

  const handleNavigate = (bookId: number) => {
    localStorage.setItem("isb-book-id", String(bookId));
    localStorage.setItem("isb-read-chapter", "1");
    setLocation("/");
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <BookOpen className="w-6 h-6 text-amber-700 dark:text-amber-400" />
          <h1 className="text-2xl font-serif font-bold text-foreground" data-testid="heading-introductions">
            {isSpanish ? "Introducciones de los Libros" : "Book Introductions"}
          </h1>
        </div>
        <p className="text-sm font-sans text-muted-foreground max-w-lg mx-auto">
          {isSpanish
            ? "Argumentos e introducciones originales de la Biblia King James de 1611, modernizados al inglés actual."
            : "Original arguments and introductions from the 1611 King James Bible, modernized into contemporary English."}
        </p>
        <p className="text-xs font-sans text-muted-foreground">
          {(version === "isb" || version === "isb-es")
            ? (isSpanish ? "Mostrando con nombres sagrados (edición ISB)" : "Showing with sacred names (ISB Edition)")
            : (isSpanish ? "Mostrando con nombres estándar (edición KJV)" : "Showing with standard names (KJV Edition)")}
        </p>
      </div>

      <div className="flex items-center justify-center gap-1 p-1 rounded-lg bg-card border border-border/50" data-testid="filter-testament">
        {([
          { key: "all" as const, label: isSpanish ? "Todos" : "All Books" },
          { key: "ot" as const, label: isSpanish ? "Antiguo Testamento" : "Old Testament" },
          { key: "nt" as const, label: isSpanish ? "Nuevo Testamento" : "New Testament" },
        ]).map(item => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={`px-3 py-1.5 text-xs font-sans rounded-md transition-all ${
              filter === item.key
                ? "bg-primary text-primary-foreground font-semibold shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-primary/10"
            }`}
            data-testid={`button-filter-${item.key}`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {booksLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="h-12 rounded-lg bg-muted animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filter !== "nt" && (
            <h2 className="text-xs font-sans font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400 pt-2" data-testid="heading-ot">
              {isSpanish ? "Antiguo Testamento" : "Old Testament"}
            </h2>
          )}
          {filteredBooks.filter(b => b.testament === "OT").map(book => (
            <BookIntroCard key={book.id} book={book} version={version} isSpanish={isSpanish} onNavigate={handleNavigate} />
          ))}
          {filter !== "ot" && (
            <>
              <h2 className="text-xs font-sans font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400 pt-4" data-testid="heading-nt">
                {isSpanish ? "Nuevo Testamento" : "New Testament"}
              </h2>
              {filteredBooks.filter(b => b.testament === "NT").map(book => (
                <BookIntroCard key={book.id} book={book} version={version} isSpanish={isSpanish} onNavigate={handleNavigate} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
