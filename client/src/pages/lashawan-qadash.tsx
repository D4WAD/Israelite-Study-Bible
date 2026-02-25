import { useState } from "react";
import { Languages, Globe } from "lucide-react";
import ancientHebrewImg from "@assets/image_1772038823962.jpeg";
import paleoHebrewImg from "@assets/image_1772038855398.jpeg";
import modernHebrewImg from "@assets/image_1772038873149.jpeg";
import fullChartImg from "@assets/image_1772038924515.jpeg";

const ALPHABET = [
  { num: 1, name: "AL", sound: "Ah", image: "Ox Head", meanings: "1st, Beginning, Strong, Power, Leader, Adanay", strongs: "H502", value: 1 },
  { num: 2, name: "Bat", sound: "Ba", image: "Tent", meanings: "In, Family, Inside, House, The Body, Within, Amid", strongs: "H1004", value: 2 },
  { num: 3, name: "Gam", sound: "Ga", image: "Foot", meanings: "Walk, Gather, Pride, A Camel, Yea, But, With", strongs: "H1571", value: 3 },
  { num: 4, name: "Dal", sound: "Da", image: "Door", meanings: "Entrance, Path, Hang, Tent Door, A Way Of Life", strongs: "H1817", value: 4 },
  { num: 5, name: "Hay", sound: "Ha", image: "Man With Arms Up", meanings: "Lo, Look, To Reveal, The, To Show, Breath, Window", strongs: "H1887/1888", value: 5 },
  { num: 6, name: "Waw", sound: "Wa", image: "Nail", meanings: "And, Join (Together), A Hook, Making Secure", strongs: "H2053", value: 6 },
  { num: 7, name: "Zan", sound: "Za", image: "A Weapon", meanings: "To Pierce, A Sword, Plow, To Cut, An Axe", strongs: "H2177", value: 7 },
  { num: 8, name: "Chat", sound: "Cha", image: "Wall", meanings: "Divide, To Protect, A Fence, Seperate, Inner Room", strongs: "H2852", value: 8 },
  { num: 9, name: "Tat", sound: "Ta", image: "Basket", meanings: "To Contain, Snake, Surround, Mud, To Twist", strongs: "H2935", value: 9 },
  { num: 10, name: "Yad", sound: "Ya", image: "Arm & Hand", meanings: "My, Strength, He, Worship, Work, Throw, Them", strongs: "H3027", value: 10 },
  { num: 11, name: "Kap", sound: "Ka", image: "Open Palm", meanings: "Tame, Bend, Open, Allow, A Wing, To Cover", strongs: "H3709", value: 20 },
  { num: 12, name: "Lam", sound: "La", image: "Sheaperds Staff", meanings: "Instruct, Teach, Doctrine, To, Toward, From", strongs: "H3808/3925", value: 30 },
  { num: 13, name: "Mam", sound: "Ma", image: "Water", meanings: "Chaos, Piss, Water, Juice, Mighty, Massive", strongs: "H4325", value: 40 },
  { num: 14, name: "Nan", sound: "Na", image: "Seed", meanings: "Son, Heir, Offspring, Life, A Fish, To Grow, Action", strongs: "H5125", value: 50 },
  { num: 15, name: "Sam", sound: "Sa", image: "Thorn", meanings: "Aid, Support, A Prop, Assist, Protect, Sharp", strongs: "H5564", value: 60 },
  { num: 16, name: "Ayin", sound: "I", image: "Eye & Rope", meanings: "See, Know, Watch, Twist, Dark, Experience", strongs: "H5869", value: 70 },
  { num: 17, name: "Pay", sound: "Pa", image: "Mouth", meanings: "Opening, Speak, To Command, Edge, Blow, Scatter", strongs: "H6310", value: 80 },
  { num: 18, name: "Taz", sound: "Taza", image: "Man On Side", meanings: "Journey, Desire, Need, Hunt, Chase, Pull Toward", strongs: "H6658/6654", value: 90 },
  { num: 19, name: "Qwah", sound: "Qa", image: "Sun On The Horizon", meanings: "Circle, Sun, Time, Behind, Last, Final, The Least", strongs: "H6971", value: 100 },
  { num: 20, name: "Rash", sound: "Ra", image: "Mands Head", meanings: "Captain, Authority, Chief, A Person, The Highest", strongs: "H7218/7217", value: 200 },
  { num: 21, name: "Shan", sound: "Sha", image: "Teeth", meanings: "Eat, Consume, Destroy, A Rock, AL Shaday", strongs: "H8127", value: 300 },
  { num: 22, name: "Taw", sound: "Tha", image: "Cross", meanings: "Last, Mark, Covenant, Sign, Seal, Ownership, Join", strongs: "H8420", value: 400 },
];

const TABLE_OF_NATIONS = [
  { num: 1, modern: "ISRAEL", lashawan: "YASHARAHLA", biblical: "12 TRIBES" },
  { num: 2, modern: "WHITE MAN", lashawan: "AH DAWAM", biblical: "EDOM" },
  { num: 3, modern: "INDIA", lashawan: "IYALAM", biblical: "ELAM", note: "Persians & Medes Isaiah 21:2" },
  { num: 4, modern: "ASSYRIA", lashawan: "AHSHAWAR", biblical: "ASSHUR", note: "Kurds & Azerbaijanis" },
  { num: 5, modern: "SYRIA", lashawan: "AHRAM", biblical: "ARAM", note: "Arameans" },
  { num: 6, modern: "ARABS", lashawan: "YASHAMIAHLA", biblical: "ISHMAEL" },
  { num: 7, modern: "CHINESE", lashawan: "MAWAAHBA", biblical: "MOAB" },
  { num: 8, modern: "JAPANESE", lashawan: "IMAWAN", biblical: "AMMON" },
  { num: 9, modern: "ETHIOPIANS", lashawan: "KAWASH", biblical: "CUSH", note: "Sudan, Kenya, Somalia" },
  { num: 10, modern: "EGYPTIANS", lashawan: "MATAZARYAM", biblical: "MIZRAIM" },
  { num: 11, modern: "NORTH AFRICA", lashawan: "PAWAT", biblical: "PHUT" },
  { num: 12, modern: "SOUTH AFRICANS", lashawan: "KANAIN", biblical: "CANAAN" },
  { num: 13, modern: "TURKEY", lashawan: "GAMAR", biblical: "GOMER", note: "France & Italy initially" },
  { num: 14, modern: "RUSSIAN", lashawan: "MAGAWAG", biblical: "MAGOG", note: "Scythians Colossians 3:11" },
  { num: 15, modern: "GREEK", lashawan: "YAWAN", biblical: "JAVAN" },
  { num: 16, modern: "GERMAN", lashawan: "ASHKANAZ", biblical: "ASHKENAZI" },
  { num: 17, modern: "SPANISH", lashawan: "THARASHYASH", biblical: "TARSHISH" },
  { num: 18, modern: "CYPRUS", lashawan: "KATHAYAM", biblical: "KITTIM" },
];

export default function LashawanQadashPage() {
  const [selectedLetter, setSelectedLetter] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <Languages className="h-8 w-8 text-primary" />
            <h1 data-testid="text-page-title" className="font-serif text-3xl sm:text-4xl font-bold text-primary tracking-tight">
              Learn Lashawan Qadash
            </h1>
          </div>
          <p className="text-muted-foreground font-sans max-w-2xl mx-auto">
            The Holy Tongue — the original language of the scriptures. Study the Ancient Hebrew, Paleo Hebrew, and Modern Hebrew letter forms, their sounds, pictographic meanings, and numerical values.
          </p>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Ancient Hebrew Sounds</h2>
            <div className="rounded-xl overflow-hidden border border-border shadow-md">
              <img
                data-testid="img-ancient-hebrew"
                src={ancientHebrewImg}
                alt="Ancient Hebrew Sounds — 22 letters with their pictographic forms and phonetic sounds"
                className="w-full h-auto"
              />
            </div>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Paleo Hebrew Sounds</h2>
            <div className="rounded-xl overflow-hidden border border-border shadow-md">
              <img
                data-testid="img-paleo-hebrew"
                src={paleoHebrewImg}
                alt="Paleo Hebrew Sounds — 22 letters in Paleo Hebrew script with phonetic sounds"
                className="w-full h-auto"
              />
            </div>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Ancient Hebrew Sounds with Modern Hebrew Letters</h2>
            <div className="rounded-xl overflow-hidden border border-border shadow-md">
              <img
                data-testid="img-modern-hebrew"
                src={modernHebrewImg}
                alt="Ancient Hebrew sounds mapped to Modern Hebrew letter forms, including final letters"
                className="w-full h-auto"
              />
            </div>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Complete Letter Chart</h2>
            <p className="text-sm text-muted-foreground font-sans mb-3">
              Names, sounds, letter forms, pictographic images, meanings, Strong's references, and numerical values for all 22 letters.
            </p>
            <div className="rounded-xl overflow-hidden border border-border shadow-md">
              <img
                data-testid="img-full-chart"
                src={fullChartImg}
                alt="Complete chart of the 22 Hebrew letters with names, sounds, pictographic images, meanings, Strong's numbers, and numerical values"
                className="w-full h-auto"
              />
            </div>
          </section>

          <section>
            <h2 className="font-serif text-2xl font-bold text-foreground mb-6">The 22 Letters — Interactive Reference</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {ALPHABET.map((letter) => (
                <button
                  key={letter.num}
                  data-testid={`button-letter-${letter.num}`}
                  onClick={() => setSelectedLetter(selectedLetter === letter.num ? null : letter.num)}
                  className={`
                    relative text-left p-4 rounded-xl border transition-all duration-200
                    ${selectedLetter === letter.num
                      ? "border-primary bg-primary/10 shadow-lg ring-1 ring-primary/30"
                      : "border-border bg-card hover:border-primary/40 hover:shadow-md"
                    }
                  `}
                >
                  <div className="flex items-baseline justify-between mb-1">
                    <span className="text-xs font-sans font-bold text-muted-foreground">{letter.num}.</span>
                    <span className="text-xs font-mono text-muted-foreground/70">{letter.value}</span>
                  </div>
                  <div className="font-serif text-xl font-bold text-foreground">{letter.name}</div>
                  <div className="text-sm font-sans text-primary font-medium">{letter.sound}</div>
                  <div className="text-xs font-sans text-muted-foreground mt-1">{letter.image}</div>
                </button>
              ))}
            </div>

            {selectedLetter && (
              <div data-testid="panel-letter-detail" className="mt-6 p-6 rounded-xl border border-primary/30 bg-card shadow-lg">
                {(() => {
                  const letter = ALPHABET.find((l) => l.num === selectedLetter)!;
                  return (
                    <div className="space-y-3">
                      <div className="flex items-baseline gap-3">
                        <h3 className="font-serif text-2xl font-bold text-primary">{letter.name}</h3>
                        <span className="text-lg font-sans text-foreground">({letter.sound})</span>
                        <span className="ml-auto text-sm font-mono text-muted-foreground">Value: {letter.value}</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-sans">
                        <div>
                          <span className="font-semibold text-muted-foreground uppercase tracking-wider text-xs">Pictograph</span>
                          <p className="text-foreground mt-1">{letter.image}</p>
                        </div>
                        <div>
                          <span className="font-semibold text-muted-foreground uppercase tracking-wider text-xs">Strong's</span>
                          <p className="text-foreground mt-1">{letter.strongs}</p>
                        </div>
                      </div>
                      <div>
                        <span className="font-semibold text-muted-foreground uppercase tracking-wider text-xs font-sans">Meanings</span>
                        <p className="text-foreground mt-1 font-sans leading-relaxed">{letter.meanings}</p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </section>

          <section>
            <div className="flex items-center gap-2 mb-4">
              <Globe className="h-6 w-6 text-primary" />
              <h2 className="font-serif text-2xl font-bold text-foreground">Table of Nations (Gen. 10)</h2>
            </div>
            <p className="text-sm text-muted-foreground font-sans mb-4">
              The nations of the world identified through scripture — their modern names, Lashawan Qadash names, and biblical origins.
            </p>
            <div className="rounded-xl border border-border overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table data-testid="table-nations" className="w-full text-sm font-sans">
                  <thead>
                    <tr className="bg-primary/10 border-b border-border">
                      <th className="px-3 py-3 text-left font-semibold text-primary w-8">#</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">Modern</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">Lashawan Qadash</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">Biblical</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TABLE_OF_NATIONS.map((nation) => (
                      <tr
                        key={nation.num}
                        data-testid={`row-nation-${nation.num}`}
                        className="border-b border-border/50 hover:bg-primary/5 transition-colors"
                      >
                        <td className="px-3 py-2.5 text-muted-foreground font-medium">{nation.num}</td>
                        <td className="px-3 py-2.5 text-foreground font-medium">{nation.modern}</td>
                        <td className="px-3 py-2.5 text-primary font-bold tracking-wide">{nation.lashawan}</td>
                        <td className="px-3 py-2.5 text-foreground">{nation.biblical}</td>
                        <td className="px-3 py-2.5 text-muted-foreground text-xs italic">{nation.note || ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
