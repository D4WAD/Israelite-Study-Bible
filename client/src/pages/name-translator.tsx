import { useState, useMemo } from "react";
import { Languages, ArrowRight, Sparkles, Copy, Check } from "lucide-react";

const ENGLISH_TO_LASHAWAN: Record<string, { lashawan: string; ancient: string; name: string; sound: string; pictograph: string }> = {
  a: { lashawan: "AL", ancient: "\u{10900}", name: "AL", sound: "Ah", pictograph: "Ox Head" },
  b: { lashawan: "Bat", ancient: "\u{10901}", name: "Bat", sound: "Ba", pictograph: "Tent" },
  c: { lashawan: "Kap", ancient: "\u{1090A}", name: "Kap", sound: "Ka", pictograph: "Open Palm" },
  d: { lashawan: "Dal", ancient: "\u{10903}", name: "Dal", sound: "Da", pictograph: "Door" },
  e: { lashawan: "Hay", ancient: "\u{10904}", name: "Hay", sound: "Ha", pictograph: "Man With Arms Up" },
  f: { lashawan: "Pay", ancient: "\u{10910}", name: "Pay", sound: "Pa", pictograph: "Mouth" },
  g: { lashawan: "Gam", ancient: "\u{10902}", name: "Gam", sound: "Ga", pictograph: "Foot" },
  h: { lashawan: "Chat", ancient: "\u{10907}", name: "Chat", sound: "Cha", pictograph: "Wall" },
  i: { lashawan: "Yad", ancient: "\u{10909}", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
  j: { lashawan: "Yad", ancient: "\u{10909}", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
  k: { lashawan: "Kap", ancient: "\u{1090A}", name: "Kap", sound: "Ka", pictograph: "Open Palm" },
  l: { lashawan: "Lam", ancient: "\u{1090B}", name: "Lam", sound: "La", pictograph: "Shepherd's Staff" },
  m: { lashawan: "Mam", ancient: "\u{1090C}", name: "Mam", sound: "Ma", pictograph: "Water" },
  n: { lashawan: "Nan", ancient: "\u{1090D}", name: "Nan", sound: "Na", pictograph: "Seed" },
  o: { lashawan: "Ayin", ancient: "\u{1090F}", name: "Ayin", sound: "I", pictograph: "Eye" },
  p: { lashawan: "Pay", ancient: "\u{10910}", name: "Pay", sound: "Pa", pictograph: "Mouth" },
  q: { lashawan: "Qwah", ancient: "\u{10912}", name: "Qwah", sound: "Qa", pictograph: "Sun On Horizon" },
  r: { lashawan: "Rash", ancient: "\u{10913}", name: "Rash", sound: "Ra", pictograph: "Man's Head" },
  s: { lashawan: "Sam", ancient: "\u{1090E}", name: "Sam", sound: "Sa", pictograph: "Thorn" },
  t: { lashawan: "Taw", ancient: "\u{10915}", name: "Taw", sound: "Tha", pictograph: "Cross" },
  u: { lashawan: "Waw", ancient: "\u{10905}", name: "Waw", sound: "Wa", pictograph: "Nail" },
  v: { lashawan: "Waw", ancient: "\u{10905}", name: "Waw", sound: "Wa", pictograph: "Nail" },
  w: { lashawan: "Waw", ancient: "\u{10905}", name: "Waw", sound: "Wa", pictograph: "Nail" },
  x: { lashawan: "Sam", ancient: "\u{1090E}", name: "Sam", sound: "Sa", pictograph: "Thorn" },
  y: { lashawan: "Yad", ancient: "\u{10909}", name: "Yad", sound: "Ya", pictograph: "Arm & Hand" },
  z: { lashawan: "Zan", ancient: "\u{10906}", name: "Zan", sound: "Za", pictograph: "Weapon" },
};

const DIGRAPH_MAP: Record<string, { lashawan: string; ancient: string; name: string; sound: string; pictograph: string }> = {
  sh: { lashawan: "Shan", ancient: "\u{10914}", name: "Shan", sound: "Sha", pictograph: "Teeth" },
  th: { lashawan: "Taw", ancient: "\u{10915}", name: "Taw", sound: "Tha", pictograph: "Cross" },
  ch: { lashawan: "Chat", ancient: "\u{10907}", name: "Chat", sound: "Cha", pictograph: "Wall" },
  tz: { lashawan: "Taz", ancient: "\u{10911}", name: "Taz", sound: "Taza", pictograph: "Man On Side" },
  ts: { lashawan: "Taz", ancient: "\u{10911}", name: "Taz", sound: "Taza", pictograph: "Man On Side" },
  ph: { lashawan: "Pay", ancient: "\u{10910}", name: "Pay", sound: "Pa", pictograph: "Mouth" },
};

interface LetterBreakdown {
  original: string;
  lashawan: string;
  ancient: string;
  name: string;
  sound: string;
  pictograph: string;
  isSpace: boolean;
}

function transliterateName(name: string): LetterBreakdown[] {
  const result: LetterBreakdown[] = [];
  const lower = name.toLowerCase();
  let i = 0;

  while (i < lower.length) {
    if (lower[i] === " ") {
      result.push({ original: " ", lashawan: " ", ancient: " ", name: "", sound: "", pictograph: "", isSpace: true });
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
          ancient: entry.ancient,
          name: entry.name,
          sound: entry.sound,
          pictograph: entry.pictograph,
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
        ancient: entry.ancient,
        name: entry.name,
        sound: entry.sound,
        pictograph: entry.pictograph,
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

  const ancientName = useMemo(() => {
    return breakdown
      .map((b) => (b.isSpace ? " " : b.ancient))
      .join("");
  }, [breakdown]);

  const handleCopy = () => {
    const text = `${inputName} → ${lashawanName} → ${ancientName}`;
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
            Translate any name into Lashawan Qadash (the Holy Tongue) and see the corresponding Ancient Hebrew letters with their pictographic meanings. Enter a name to see the letter-by-letter breakdown.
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
                    <span className="block text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wider mb-2">Ancient Hebrew</span>
                    <span data-testid="text-ancient-name" className="text-3xl font-bold text-foreground" dir="rtl">{ancientName}</span>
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
                        <th className="px-3 py-3 text-left font-semibold text-primary">Pictograph</th>
                        <th className="px-3 py-3 text-center font-semibold text-primary">Ancient Hebrew</th>
                      </tr>
                    </thead>
                    <tbody>
                      {breakdown.filter((b) => !b.isSpace).map((b, idx) => (
                        <tr key={idx} className="border-b border-border/50 hover:bg-primary/5 transition-colors">
                          <td className="px-3 py-2.5 text-foreground font-bold text-lg">{b.original}</td>
                          <td className="px-3 py-2.5 text-primary font-medium">{b.name}</td>
                          <td className="px-3 py-2.5 text-foreground">{b.sound}</td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs">{b.pictograph}</td>
                          <td className="px-3 py-2.5 text-center text-3xl">{b.ancient}</td>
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
