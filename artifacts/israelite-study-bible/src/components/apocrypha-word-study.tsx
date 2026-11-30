import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useLanguage } from "@/lib/i18n";
import { useVersion } from "@/lib/version-context";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { normalizeConcordanceWord, type ApocryphaConcordanceResponse } from "@shared/apocrypha-study";
import { ApocryphaGreekStudy } from "./apocrypha-greek-study";

export function ApocryphaWordStudy({ word, onNavigate }: {
  word: string;
  onNavigate?: (bookId: number, chapter: number, verse: number, highlightHint?: string) => void;
}) {
  const { language } = useLanguage();
  const es = language === "es";
  const { displayBookName } = useVersion();
  const [, navigate] = useLocation();
  const [offset, setOffset] = useState(0);
  const [bookId, setBookId] = useState("");
  const normalized = normalizeConcordanceWord(word);
  const englishSearch = !/[\u0370-\u03ff\u1f00-\u1fff]/u.test(word) && !/^[Gg]\d+[A-Za-z]*$/.test(word);
  const { data, isLoading, isError, refetch } = useQuery<ApocryphaConcordanceResponse>({
    queryKey: ["/api/apocrypha/concordance", normalized, offset, bookId],
    queryFn: async () => {
      const params = new URLSearchParams({ word: normalized, offset: String(offset) });
      if (bookId) params.set("bookId", bookId);
      const response = await fetch(`/api/apocrypha/concordance?${params}`);
      if (!response.ok) throw new Error("Concordance request failed");
      return response.json();
    },
    enabled: !!normalized && englishSearch,
  });
  if (!normalized) return null;
  if (!englishSearch) return <ApocryphaGreekStudy key={word} initialQuery={word} />;

  return (
    <section className="rounded-xl border border-border bg-card p-4 space-y-4" data-testid="apocrypha-word-study">
      <ApocryphaGreekStudy key={word} initialQuery={word} />
      <div>
        <h2 className="font-serif text-lg font-semibold">
          {es ? "Concordancia de los Apócrifos" : "Apocrypha concordance"}: “{normalized}”
        </h2>
        <p className="text-xs text-muted-foreground mt-2">
          {es
            ? "Coincidencias exactas en el texto inglés ISB de los Apócrifos. No son vínculos verificados a palabras griegas o hebreas. Las coincidencias del léxico son posibilidades de búsqueda, no el original confirmado de este versículo."
            : "Exact English-word matches in the app’s ISB Apocrypha text. These are not verified Greek or Hebrew word tags. Lexicon search matches are possibilities, not the confirmed original word in this verse."}
        </p>
      </div>
      {isLoading ? <Skeleton className="h-20 w-full" /> : isError ? (
        <div role="alert" className="text-sm text-destructive">
          {es ? "No se pudo cargar la concordancia." : "Could not load the concordance."}{" "}
          <button className="underline" onClick={() => refetch()}>{es ? "Reintentar" : "Retry"}</button>
        </div>
      ) : data && (
        <>
          <label className="block text-sm">
            {es ? "Libro" : "Book"}
            <select className="mt-1 block w-full rounded-md border border-input bg-background p-2"
              value={bookId} onChange={event => { setOffset(0); setBookId(event.target.value); }}
              data-testid="apocrypha-book-filter">
              <option value="">{es ? "Todos los Apócrifos" : "All Apocrypha"}</option>
              {data.books.map(book => <option key={book.id} value={book.id}>{displayBookName(book.name)}</option>)}
            </select>
          </label>
          <p className="text-sm text-muted-foreground" data-testid="apocrypha-result-count">
            {data.totalVerses} {es ? "versículos coincidentes" : "matching verses"}
          </p>
          {data.dictionary && (
            <div className="border-t border-border pt-3">
              <h3 className="font-semibold text-sm">{es ? "Diccionario bíblico inglés" : "English Bible dictionary"}: {data.dictionary.word}</h3>
              <p className="text-sm whitespace-pre-wrap mt-1">{data.dictionary.definition}</p>
            </div>
          )}
          <div className="space-y-2">
            {data.results.map(verse => (
              <button key={`${verse.bookId}:${verse.chapter}:${verse.verse}`}
                data-testid={`apocrypha-verse-${verse.bookId}-${verse.chapter}-${verse.verse}`}
                className="block w-full rounded-md border border-border p-3 text-left hover:bg-primary/5"
                onClick={() => {
                  if (onNavigate) onNavigate(verse.bookId, verse.chapter, verse.verse, normalized);
                  else navigate(`/?book=${verse.bookId}&chapter=${verse.chapter}&verse=${verse.verse}&word=${encodeURIComponent(normalized)}`);
                }}>
                <span className="block text-xs font-semibold text-primary">{displayBookName(verse.bookName)} {verse.chapter}:{verse.verse}</span>
                <span className="font-serif text-sm">{verse.text.replace(/^#\s*/, "")}</span>
              </button>
            ))}
          </div>
          {!data.results.length && <p className="text-sm text-muted-foreground">
            {es ? "No hay coincidencias exactas. Prueba otra forma inglesa de la palabra." : "No exact matches. Try another English form of the word."}
          </p>}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 30))}>
              {es ? "Anterior" : "Previous"}
            </Button>
            <Button variant="outline" size="sm" disabled={data.nextOffset === null} onClick={() => setOffset(data.nextOffset ?? offset)}>
              {es ? "Siguiente" : "Next"}
            </Button>
          </div>
          <a className="text-sm text-primary underline block"
            href={`/strongs?q=${encodeURIComponent(normalized)}&scope=apocrypha`}>
            {es ? "Abrir léxico y concordancia de los Apócrifos" : "Open Apocrypha lexicon and concordance"}
          </a>
        </>
      )}
    </section>
  );
}
