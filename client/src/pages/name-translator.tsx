import { useState, useMemo } from "react";
import { Languages, ArrowRight, Sparkles, Copy, Check } from "lucide-react";

const ENGLISH_TO_LASHAWAN: Record<string, { lashawan: string; hebrew: string; name: string; sound: string }> = {
  a: { lashawan: "AL", hebrew: "א", name: "AL", sound: "Ah" },
  b: { lashawan: "Bat", hebrew: "ב", name: "Bat", sound: "Ba" },
  c: { lashawan: "Kap", hebrew: "כ", name: "Kap", sound: "Ka" },
  d: { lashawan: "Dal", hebrew: "ד", name: "Dal", sound: "Da" },
  e: { lashawan: "Hay", hebrew: "ה", name: "Hay", sound: "Ha" },
  f: { lashawan: "Pay", hebrew: "פ", name: "Pay", sound: "Pa" },
  g: { lashawan: "Gam", hebrew: "ג", name: "Gam", sound: "Ga" },
  h: { lashawan: "Chat", hebrew: "ח", name: "Chat", sound: "Cha" },
  i: { lashawan: "Yad", hebrew: "י", name: "Yad", sound: "Ya" },
  j: { lashawan: "Yad", hebrew: "י", name: "Yad", sound: "Ya" },
  k: { lashawan: "Kap", hebrew: "כ", name: "Kap", sound: "Ka" },
  l: { lashawan: "Lam", hebrew: "ל", name: "Lam", sound: "La" },
  m: { lashawan: "Mam", hebrew: "מ", name: "Mam", sound: "Ma" },
  n: { lashawan: "Nan", hebrew: "נ", name: "Nan", sound: "Na" },
  o: { lashawan: "Ayin", hebrew: "ע", name: "Ayin", sound: "I" },
  p: { lashawan: "Pay", hebrew: "פ", name: "Pay", sound: "Pa" },
  q: { lashawan: "Qwah", hebrew: "ק", name: "Qwah", sound: "Qa" },
  r: { lashawan: "Rash", hebrew: "ר", name: "Rash", sound: "Ra" },
  s: { lashawan: "Sam", hebrew: "ס", name: "Sam", sound: "Sa" },
  t: { lashawan: "Taw", hebrew: "ת", name: "Taw", sound: "Tha" },
  u: { lashawan: "Waw", hebrew: "ו", name: "Waw", sound: "Wa" },
  v: { lashawan: "Waw", hebrew: "ו", name: "Waw", sound: "Wa" },
  w: { lashawan: "Waw", hebrew: "ו", name: "Waw", sound: "Wa" },
  x: { lashawan: "Sam", hebrew: "ס", name: "Sam", sound: "Sa" },
  y: { lashawan: "Yad", hebrew: "י", name: "Yad", sound: "Ya" },
  z: { lashawan: "Zan", hebrew: "ז", name: "Zan", sound: "Za" },
};

const DIGRAPH_MAP: Record<string, { lashawan: string; hebrew: string; name: string; sound: string }> = {
  sh: { lashawan: "Shan", hebrew: "ש", name: "Shan", sound: "Sha" },
  th: { lashawan: "Taw", hebrew: "ת", name: "Taw", sound: "Tha" },
  ch: { lashawan: "Chat", hebrew: "ח", name: "Chat", sound: "Cha" },
  tz: { lashawan: "Taz", hebrew: "צ", name: "Taz", sound: "Taza" },
  ts: { lashawan: "Taz", hebrew: "צ", name: "Taz", sound: "Taza" },
  ph: { lashawan: "Pay", hebrew: "פ", name: "Pay", sound: "Pa" },
};

interface LetterBreakdown {
  original: string;
  lashawan: string;
  hebrew: string;
  name: string;
  sound: string;
  isSpace: boolean;
}

function transliterateName(name: string): LetterBreakdown[] {
  const result: LetterBreakdown[] = [];
  const lower = name.toLowerCase();
  let i = 0;

  while (i < lower.length) {
    if (lower[i] === " ") {
      result.push({ original: " ", lashawan: " ", hebrew: " ", name: "", sound: "", isSpace: true });
      i++;
      continue;
    }

    if (i + 1 < lower.length) {
      const digraph = lower.slice(i, i + 2);
      if (DIGRAPH_MAP[digraph]) {
        const entry = DIGRAPH_MAP[digraph];
        result.push({
          original: name.slice(i, i + 2),
          lashawan: entry.lashawan,
          hebrew: entry.hebrew,
          name: entry.name,
          sound: entry.sound,
          isSpace: false,
        });
        i += 2;
        continue;
      }
    }

    const ch = lower[i];
    const entry = ENGLISH_TO_LASHAWAN[ch];
    if (entry) {
      result.push({
        original: name[i],
        lashawan: entry.lashawan,
        hebrew: entry.hebrew,
        name: entry.name,
        sound: entry.sound,
        isSpace: false,
      });
    }
    i++;
  }

  return result;
}

const EXAMPLE_NAMES = [
  "David", "Moses", "Abraham", "Sarah", "Israel",
  "Daniel", "Solomon", "Ezra", "Ruth", "Esther",
  "Jacob", "Joseph", "Samuel", "Joshua", "Elijah",
];

export default function NameTranslatorPage() {
  const [inputName, setInputName] = useState("");
  const [copied, setCopied] = useState(false);

  const breakdown = useMemo(() => {
    return inputName.trim() ? transliterateName(inputName.trim()) : [];
  }, [inputName]);

  const lashawanName = useMemo(() => {
    return breakdown
      .map((b) => (b.isSpace ? " " : b.sound))
      .join("");
  }, [breakdown]);

  const hebrewName = useMemo(() => {
    return breakdown
      .map((b) => (b.isSpace ? " " : b.hebrew))
      .join("");
  }, [breakdown]);

  const handleCopy = () => {
    const text = `${inputName} → ${lashawanName} → ${hebrewName}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <Languages className="h-8 w-8 text-primary" />
            <h1 data-testid="text-page-title" className="font-serif text-3xl sm:text-4xl font-bold text-primary tracking-tight">
              Name Translator
            </h1>
          </div>
          <p className="text-muted-foreground font-sans max-w-2xl mx-auto">
            Translate any name into Lashawan Qadash (the Holy Tongue) and see the corresponding Modern Hebrew letters. Enter a name to see the letter-by-letter breakdown.
          </p>
        </div>

        <div className="space-y-8">
          <section className="bg-card rounded-xl border border-border p-6 shadow-md">
            <label htmlFor="name-input" className="block text-sm font-sans font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Enter a Name
            </label>
            <input
              id="name-input"
              data-testid="input-name"
              type="text"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              placeholder="Type a name..."
              className="w-full px-4 py-3 text-lg font-serif rounded-lg border border-border bg-background text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-colors"
            />

            <div className="flex flex-wrap gap-2 mt-4">
              <span className="text-xs font-sans text-muted-foreground mr-1 self-center">Try:</span>
              {EXAMPLE_NAMES.map((name) => (
                <button
                  key={name}
                  data-testid={`button-example-${name.toLowerCase()}`}
                  onClick={() => setInputName(name)}
                  className="px-2.5 py-1 text-xs font-sans rounded-full border border-border bg-background hover:bg-primary/10 hover:border-primary/40 text-foreground transition-colors"
                >
                  {name}
                </button>
              ))}
            </div>
          </section>

          {breakdown.length > 0 && (
            <>
              <section className="bg-card rounded-xl border border-border p-6 shadow-md">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <h2 className="font-serif text-xl font-bold text-foreground">Translation Result</h2>
                  </div>
                  <button
                    data-testid="button-copy"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-sans rounded-lg border border-border hover:bg-primary/10 hover:border-primary/40 text-muted-foreground transition-colors"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div className="p-4 rounded-lg bg-background border border-border">
                    <span className="block text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wider mb-2">English</span>
                    <span data-testid="text-english-name" className="text-2xl font-serif font-bold text-foreground">{inputName}</span>
                  </div>
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20 relative">
                    <ArrowRight className="hidden sm:block absolute -left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                    <span className="block text-xs font-sans font-semibold text-primary uppercase tracking-wider mb-2">Lashawan Qadash</span>
                    <span data-testid="text-lashawan-name" className="text-2xl font-serif font-bold text-primary">{lashawanName}</span>
                  </div>
                  <div className="p-4 rounded-lg bg-background border border-border relative">
                    <ArrowRight className="hidden sm:block absolute -left-6 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                    <span className="block text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wider mb-2">Modern Hebrew</span>
                    <span data-testid="text-hebrew-name" className="text-3xl font-bold text-foreground" dir="rtl">{hebrewName}</span>
                  </div>
                </div>
              </section>

              <section className="bg-card rounded-xl border border-border p-6 shadow-md">
                <h2 className="font-serif text-xl font-bold text-foreground mb-4">Letter-by-Letter Breakdown</h2>
                <div className="overflow-x-auto">
                  <table data-testid="table-breakdown" className="w-full text-sm font-sans">
                    <thead>
                      <tr className="bg-primary/10 border-b border-border">
                        <th className="px-3 py-3 text-left font-semibold text-primary">English</th>
                        <th className="px-3 py-3 text-left font-semibold text-primary">Letter Name</th>
                        <th className="px-3 py-3 text-left font-semibold text-primary">Sound</th>
                        <th className="px-3 py-3 text-center font-semibold text-primary">Hebrew</th>
                      </tr>
                    </thead>
                    <tbody>
                      {breakdown.filter((b) => !b.isSpace).map((b, idx) => (
                        <tr key={idx} className="border-b border-border/50 hover:bg-primary/5 transition-colors">
                          <td className="px-3 py-2.5 text-foreground font-bold text-lg">{b.original}</td>
                          <td className="px-3 py-2.5 text-primary font-medium">{b.name}</td>
                          <td className="px-3 py-2.5 text-foreground">{b.sound}</td>
                          <td className="px-3 py-2.5 text-center text-2xl">{b.hebrew}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
