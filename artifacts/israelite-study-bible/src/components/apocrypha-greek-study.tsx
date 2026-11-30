import { customResponseFetch as fetch } from "@workspace/api-client-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  APOCRYPHA_GREEK_BOOKS, normalizeGreekForm,
  type GreekLexiconResponse, type GreekChapterResponse,
  type GreekOccurrenceResponse, type GreekReferenceSource,
} from "@shared/apocrypha-greek";

async function referenceRequest<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error("The reference data could not be loaded.");
  return response.json();
}

function SourceCredit({ source }: { source: GreekReferenceSource }) {
  return (
    <details className="text-xs text-muted-foreground">
      <summary className="cursor-pointer">{source.title} · {source.license}</summary>
      <p className="mt-2">{source.attribution}</p>
      <a className="text-primary underline" href={source.url} target="_blank" rel="noreferrer">Source / {source.revision.slice(0, 10)}</a>
      <p className="break-all mt-1">SHA-256: {source.checksums.join(" · ")}</p>
    </details>
  );
}

export function ApocryphaGreekStudy({ initialQuery }: { initialQuery: string }) {
  const { language } = useLanguage();
  const es = language === "es";
  const [input, setInput] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);
  const [textOpen, setTextOpen] = useState(false);
  const [book, setBook] = useState("Wis");
  const [chapter, setChapter] = useState(1);
  const [selectedVerse, setSelectedVerse] = useState<number | null>(null);
  const [occurrenceWord, setOccurrenceWord] = useState("");
  const [occurrenceBook, setOccurrenceBook] = useState("");
  const [offset, setOffset] = useState(0);

  const lexicon = useQuery({
    queryKey: ["/api/apocrypha/greek/lexicon", query],
    queryFn: () => referenceRequest<GreekLexiconResponse>(`/api/apocrypha/greek/lexicon?q=${encodeURIComponent(query)}`),
    enabled: !!query.trim(),
  });
  const books = useQuery({
    queryKey: ["/api/apocrypha/greek/books"],
    queryFn: () => referenceRequest<{ books: { code: string; name: string; chapters: number[] }[]; source: GreekReferenceSource }>("/api/apocrypha/greek/books"),
    enabled: textOpen,
  });
  const text = useQuery({
    queryKey: ["/api/apocrypha/greek/chapter", book, chapter],
    queryFn: () => referenceRequest<GreekChapterResponse>(`/api/apocrypha/greek/chapter?book=${book}&chapter=${chapter}`),
    enabled: textOpen && !!books.data,
  });
  const occurrences = useQuery({
    queryKey: ["/api/apocrypha/greek/occurrences", occurrenceWord, offset, occurrenceBook],
    queryFn: () => referenceRequest<GreekOccurrenceResponse>(
      `/api/apocrypha/greek/occurrences?word=${encodeURIComponent(occurrenceWord)}&offset=${offset}${occurrenceBook ? `&book=${occurrenceBook}` : ""}`,
    ),
    enabled: !!occurrenceWord,
  });
  const selectGreekWord = (value: string) => {
    // Strip only surrounding punctuation, never invent a lemma.
    const word = value.replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, "");
    setInput(word);
    setQuery(word);
    setOccurrenceWord(word);
    setOffset(0);
  };
  const errorBox = (retry: () => unknown) => (
    <p className="text-sm text-destructive" role="alert">
      {es ? "No se pudo cargar la fuente." : "Could not load the source."}{" "}
      <button className="underline" onClick={retry}>{es ? "Reintentar" : "Retry"}</button>
    </p>
  );

  return (
    <section className="space-y-4 rounded-xl border border-primary/20 bg-background p-4" data-testid="apocrypha-greek-study">
      <h2 className="font-serif text-xl font-semibold">{es ? "Léxico griego de los Apócrifos y la Septuaginta" : "Apocrypha & Septuagint Greek lexicon"}</h2>
      <p className="text-xs text-muted-foreground">
        {es
          ? "Definiciones de fuentes, no generadas por IA. Buscar una palabra inglesa ofrece candidatos: no confirma la palabra original de un versículo. El texto griego tiene su propia numeración y no está alineado palabra por palabra al inglés."
          : "Source-based definitions, not AI-generated. An English search returns candidates, not a verified original word for a verse. The Greek source has its own numbering and is not word-aligned to the English translation."}
      </p>
      <form className="flex gap-2" onSubmit={event => { event.preventDefault(); setQuery(input.trim()); }}>
        <label className="sr-only" htmlFor="apocrypha-greek-query">{es ? "Buscar en el léxico griego" : "Search Greek lexicon"}</label>
        <Input id="apocrypha-greek-query" maxLength={80} value={input} onChange={event => setInput(event.target.value)}
          placeholder={es ? "Griego, inglés, transliteración o ID" : "Greek, English, transliteration or ID"} data-testid="apocrypha-greek-query" />
        <Button type="submit" disabled={!input.trim()}>{es ? "Buscar" : "Search"}</Button>
      </form>
      {lexicon.isLoading ? <Skeleton className="h-24 w-full" /> : lexicon.isError ? errorBox(() => lexicon.refetch()) : lexicon.data && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">
            {lexicon.data.total} {es ? "entradas; se muestran hasta 30." : "entries; showing up to 30."}
          </p>
          {!lexicon.data.entries.length && <p className="text-sm text-muted-foreground">
            {es
              ? "No hay una entrada de lema exacta para esta búsqueda. Una forma flexionada puede requerir buscar su lema: no se asigna uno automáticamente."
              : "No matching headword entry. An inflected form may require a separate headword search; no lemma is assigned automatically."}
          </p>}
          {lexicon.data.entries.map(entry => (
            <details key={entry.id} className="rounded-md border border-border p-3" data-testid={`apocrypha-lexicon-${entry.id}`}>
              <summary className="cursor-pointer">
                <span className="font-serif text-lg">{entry.headword || (es ? "Lema no indicado en la fuente" : "Headword not supplied in source")}</span>{" "}
                <span className="text-xs text-muted-foreground">{entry.id} · {entry.transliteration}</span>
                <span className="block text-sm text-primary">{entry.gloss}</span>
              </summary>
              <p className="text-xs text-muted-foreground mt-3">{es ? "Identificador léxico STEP" : "STEP lexical identifier"}: {entry.id} · {entry.morphology}</p>
              <p className="text-sm whitespace-pre-wrap mt-2 leading-relaxed">{entry.definition}</p>
              {entry.headword.split(/[,;]/).map(form => form.trim()).filter(form => /^[\p{Script=Greek}\p{M}]+$/u.test(form)).map(form => (
                <Button key={form} type="button" variant="outline" size="sm" className="mt-3 mr-2"
                  onClick={() => selectGreekWord(form)}>
                  {es ? "Buscar esta forma griega" : "Find this Greek form"}: {form}
                </Button>
              ))}
            </details>
          ))}
          <SourceCredit source={lexicon.data.source} />
        </div>
      )}

      <details open={textOpen} onToggle={event => setTextOpen(event.currentTarget.open)} className="border-t border-border pt-3">
        <summary className="cursor-pointer font-semibold">{es ? "Leer y tocar palabras del texto griego" : "Read and tap words in the Greek source"}</summary>
        <p className="text-xs text-muted-foreground mt-2">
          {es
            ? "Swete: Apócrifos, variantes y colecciones griegas relacionadas. No incluye todos los libros (por ejemplo, 2 Esdras). No suponga que los números de versículo coinciden con el inglés."
            : "Swete: Apocrypha, variants and related Greek collections. Not every book is supplied (for example, 2 Esdras is absent). Do not assume its verse numbers match the English text."}
        </p>
        {books.isLoading ? <Skeleton className="h-16 w-full mt-3" /> : books.isError ? errorBox(() => books.refetch()) : books.data && (
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap gap-2">
              <label className="min-w-0 flex-1 text-sm">{es ? "Libro de la fuente" : "Source book"}
                <select value={book} className="block w-full border border-input bg-background rounded-md p-2 mt-1"
                  onChange={event => {
                    setBook(event.target.value);
                    setChapter(books.data.books.find(item => item.code === event.target.value)?.chapters[0] ?? 1);
                    setSelectedVerse(null);
                  }} data-testid="apocrypha-greek-book">
                  {books.data.books.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
                </select>
              </label>
              <label className="text-sm">{es ? "Capítulo" : "Chapter"}
                <select value={chapter} onChange={event => { setChapter(Number(event.target.value)); setSelectedVerse(null); }}
                  className="block border border-input bg-background rounded-md p-2 mt-1" data-testid="apocrypha-greek-chapter">
                  {books.data.books.find(item => item.code === book)?.chapters.map(value => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
            </div>
            {text.isLoading ? <Skeleton className="h-24 w-full" /> : text.isError ? errorBox(() => text.refetch()) : text.data && (
              <>
                <div className="max-h-96 overflow-y-auto space-y-3 border border-border rounded-md p-3" data-testid="apocrypha-greek-text">
                  {text.data.verses.map(verse => (
                    <p key={verse.verse} className={selectedVerse === verse.verse ? "rounded bg-primary/10 p-2 font-serif text-lg" : "font-serif text-lg"}>
                      <span className="text-xs text-primary mr-2">{verse.chapter}:{verse.verse}</span>
                      {verse.tokens.map(token => (
                        <button key={token.sourceId} type="button" onClick={() => selectGreekWord(token.text)}
                          disabled={!/[\p{Script=Greek}]/u.test(token.text)}
                          className={`mr-1 rounded hover:bg-primary/10 focus-visible:outline focus-visible:outline-primary ${occurrenceWord && normalizeGreekForm(token.text) === normalizeGreekForm(occurrenceWord) ? "bg-primary/15" : ""}`}
                          data-testid={`greek-token-${token.sourceId}`}>
                          {token.text}
                        </button>
                      ))}
                    </p>
                  ))}
                </div>
                <SourceCredit source={text.data.source} />
              </>
            )}
          </div>
        )}
      </details>

      {occurrenceWord && (
        <div className="border-t border-border pt-3 space-y-3" data-testid="apocrypha-greek-occurrences">
          <h3 className="font-semibold">{es ? "Concordancia de la forma griega" : "Greek-form concordance"}: {occurrenceWord}</h3>
          <p className="text-xs text-muted-foreground">
            {es ? "Ignora acentos y mayúsculas; no combina formas flexionadas. Incluye variantes de la fuente y libros griegos relacionados." : "Accent/case-insensitive form search, not a combined lemma search. Includes source variants and related Greek books."}
          </p>
          <label className="block text-sm">{es ? "Filtrar por libro de la fuente" : "Filter by source book"}
            <select value={occurrenceBook} onChange={event => { setOccurrenceBook(event.target.value); setOffset(0); }}
              className="block w-full border border-input bg-background rounded-md p-2 mt-1">
              <option value="">{es ? "Toda la colección griega" : "Whole Greek source collection"}</option>
              {Object.entries(APOCRYPHA_GREEK_BOOKS).map(([code, name]) => <option key={code} value={code}>{name}</option>)}
            </select>
          </label>
          {occurrences.isLoading ? <Skeleton className="h-24 w-full" /> : occurrences.isError ? errorBox(() => occurrences.refetch()) : occurrences.data && (
            <>
              <p className="text-sm">{occurrences.data.totalTokens} {es ? "palabras en" : "tokens in"} {occurrences.data.totalVerses} {es ? "pasajes de la fuente" : "source passages"}</p>
              {occurrences.data.results.map(verse => (
                <button type="button" key={`${verse.book}.${verse.chapter}.${verse.verse}`}
                  className="block w-full text-left border border-border rounded-md p-3 hover:bg-primary/5"
                  onClick={() => { setBook(verse.book); setChapter(verse.chapter); setSelectedVerse(verse.verse); setTextOpen(true); }}>
                  <span className="text-xs font-semibold text-primary block">{APOCRYPHA_GREEK_BOOKS[verse.book]} {verse.chapter}:{verse.verse}</span>
                  <span className="font-serif">{verse.tokens.map(token => token.text).join(" ")}</span>
                </button>
              ))}
              {!occurrences.data.totalVerses && <p className="text-sm text-muted-foreground">{es ? "No se encontró esta forma en la colección." : "This form was not found in the source collection."}</p>}
              <div className="flex gap-2">
                <Button size="sm" variant="outline" disabled={offset === 0} onClick={() => setOffset(Math.max(0, offset - 30))}>{es ? "Anterior" : "Previous"}</Button>
                <Button size="sm" variant="outline" disabled={occurrences.data.nextOffset === null} onClick={() => setOffset(occurrences.data!.nextOffset ?? offset)}>{es ? "Siguiente" : "Next"}</Button>
              </div>
              <SourceCredit source={occurrences.data.source} />
            </>
          )}
        </div>
      )}
    </section>
  );
}
