import { useState, useMemo, Fragment } from "react";
import { Languages, Globe, ChevronDown, ChevronUp, ScrollText, PenLine, Shield, BookOpen, Search } from "lucide-react";
import { Link } from "wouter";
import { ScriptureLink } from "@/components/scripture-link";
import { HEBREW_VOCABULARY } from "@/lib/hebrew-vocab-data";
import { Input } from "@/components/ui/input";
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

const TWELVE_TRIBES = [
  { num: 1, lashawan: "RAAHWABAN", ancient: "𐤓𐤀𐤅𐤁𐤍", modern: "ראובן", english: "REUBEN", mother: "Leah", meaning: "Behold, a son",
    prophecy: "Reuben, thou art my firstborn, my might, and the beginning of my strength, the excellency of dignity, and the excellency of power: Unstable as water, thou shalt not excel; because thou wentest up to thy father's bed; then defiledst thou it: he went up to my couch.",
    verses: "Genesis 49:3-4" },
  { num: 2, lashawan: "SHAMAIWAN", ancient: "𐤔𐤌𐤏𐤅𐤍", modern: "שמעון", english: "SIMEON", mother: "Leah", meaning: "Heard",
    prophecy: "Simeon and Levi are brethren; instruments of cruelty are in their habitations. O my soul, come not thou into their secret; unto their assembly, mine honour, be not thou united: for in their anger they slew a man, and in their selfwill they digged down a wall. Cursed be their anger, for it was fierce; and their wrath, for it was cruel: I will divide them in Jacob (Yaiqab), and scatter them in Yasharahla.",
    verses: "Genesis 49:5-7" },
  { num: 3, lashawan: "LAWAYA", ancient: "𐤋𐤅𐤉", modern: "לוי", english: "LEVI", mother: "Leah", meaning: "Joined, Attached",
    prophecy: "Simeon and Levi are brethren; instruments of cruelty are in their habitations. O my soul, come not thou into their secret; unto their assembly, mine honour, be not thou united: for in their anger they slew a man, and in their selfwill they digged down a wall. Cursed be their anger, for it was fierce; and their wrath, for it was cruel: I will divide them in Jacob (Yaiqab), and scatter them in Yasharahla.",
    verses: "Genesis 49:5-7" },
  { num: 4, lashawan: "YAHAWADAH", ancient: "𐤉𐤄𐤅𐤃𐤄", modern: "יהודה", english: "JUDAH", mother: "Leah", meaning: "Praised",
    prophecy: "Judah (Yahawadah), thou art he whom thy brethren shall praise: thy hand shall be in the neck of thine enemies; thy father's children shall bow down before thee. Judah (Yahawadah) is a lion's whelp: from the prey, my son, thou art gone up: he stooped down, he couched as a lion, and as an old lion; who shall rouse him up? The sceptre shall not depart from Judah (Yahawadah), nor a lawgiver from between his feet, until Shiloh come; and unto him shall the gathering of the people be.",
    verses: "Genesis 49:8-10" },
  { num: 5, lashawan: "DAN", ancient: "𐤃𐤍", modern: "דן", english: "DAN", mother: "Bilhah", meaning: "Judge",
    prophecy: "Dan shall judge his people, as one of the tribes of Yasharahla. Dan shall be a serpent by the way, an adder in the path, that biteth the horse heels, so that his rider shall fall backward. I have waited for thy salvation, O Yahawah.",
    verses: "Genesis 49:16-18" },
  { num: 6, lashawan: "NAPATHALAYA", ancient: "𐤍𐤐𐤕𐤋𐤉", modern: "נפתלי", english: "NAPHTALI", mother: "Bilhah", meaning: "My wrestling",
    prophecy: "Naphtali is a hind let loose: he giveth goodly words.",
    verses: "Genesis 49:21" },
  { num: 7, lashawan: "GAD", ancient: "𐤂𐤃", modern: "גד", english: "GAD", mother: "Zilpah", meaning: "Fortune, Troop",
    prophecy: "Gad, a troop shall overcome him: but he shall overcome at the last.",
    verses: "Genesis 49:19" },
  { num: 8, lashawan: "AHSHAR", ancient: "𐤀𐤔𐤓", modern: "אשר", english: "ASHER", mother: "Zilpah", meaning: "Happy, Blessed",
    prophecy: "Out of Asher his bread shall be fat, and he shall yield royal dainties.",
    verses: "Genesis 49:20" },
  { num: 9, lashawan: "YASHASHAKAR", ancient: "𐤉𐤔𐤔𐤊𐤓", modern: "יששכר", english: "ISSACHAR", mother: "Leah", meaning: "Reward, Wages",
    prophecy: "Issachar is a strong ass couching down between two burdens: And he saw that rest was good, and the land that it was pleasant; and bowed his shoulder to bear, and became a servant unto tribute.",
    verses: "Genesis 49:14-15" },
  { num: 10, lashawan: "ZABAWALAN", ancient: "𐤆𐤁𐤅𐤋𐤍", modern: "זבולן", english: "ZEBULUN", mother: "Leah", meaning: "Dwelling, Honor",
    prophecy: "Zebulun shall dwell at the haven of the sea; and he shall be for an haven of ships; and his border shall be unto Zidon.",
    verses: "Genesis 49:13" },
  { num: 11, lashawan: "YAWASAP", ancient: "𐤉𐤅𐤎𐤐", modern: "יוסף", english: "JOSEPH", mother: "Rachel", meaning: "He will add",
    prophecy: "Joseph is a fruitful bough, even a fruitful bough by a well; whose branches run over the wall: The archers have sorely grieved him, and shot at him, and hated him: But his bow abode in strength, and the arms of his hands were made strong by the hands of the mighty God of Jacob (Yaiqab); (from thence is the shepherd, the stone of Yasharahla:) Even by the God of thy father, who shall help thee; and by the Almighty, who shall bless thee with blessings of heaven above, blessings of the deep that lieth under, blessings of the breasts, and of the womb.",
    verses: "Genesis 49:22-25" },
  { num: 12, lashawan: "BANYAMAN", ancient: "𐤁𐤍𐤉𐤌𐤍", modern: "בנימן", english: "BENJAMIN", mother: "Rachel", meaning: "Son of the right hand",
    prophecy: "Benjamin shall ravin as a wolf: in the morning he shall devour the prey, and at night he shall divide the spoil.",
    verses: "Genesis 49:27" },
];

const HALF_TRIBES = [
  { lashawan: "AHPARYAM", ancient: "𐤀𐤐𐤓𐤉𐤌", modern: "אפרים", english: "EPHRAIM", father: "Joseph", meaning: "Doubly fruitful" },
  { lashawan: "MANASHAH", ancient: "𐤌𐤍𐤔𐤄", modern: "מנשה", english: "MANASSEH", father: "Joseph", meaning: "Causing to forget" },
];

const TABLE_OF_NATIONS = [
  { num: 1, modern: "ISRAEL", lashawan: "YASHARAHLA", biblical: "12 TRIBES", note: "", prophecies: [
    { ref: "Deuteronomy 28:64", text: "Yahawah shall scatter thee among all people, from the one end of the earth even unto the other." },
    { ref: "Isaiah 11:12", text: "He shall set up an ensign for the nations, and shall assemble the outcasts of Yasharahla." },
    { ref: "Jeremiah 30:10", text: "I will save thee from afar, and thy seed from the land of their captivity." },
  ]},
  { num: 2, modern: "WHITE MAN", lashawan: "AH DAWAM", biblical: "EDOM", note: "", prophecies: [
    { ref: "Obadiah 1:18", text: "The house of Jacob (Yaiqab) shall be a fire, and the house of Joseph a flame, and the house of Esau for stubble." },
    { ref: "Malachi 1:3-4", text: "I hated Esau, and laid his mountains and his heritage waste." },
    { ref: "Ezekiel 35:9", text: "I will make thee perpetual desolations, and thy cities shall not return." },
  ]},
  { num: 3, modern: "INDIA", lashawan: "IYALAM", biblical: "ELAM", note: "Persians & Medes Isaiah 21:2", prophecies: [
    { ref: "Jeremiah 49:36-39", text: "I will bring the four winds upon Elam, and will scatter them toward all those winds... I will set my throne in Elam." },
    { ref: "Isaiah 21:2", text: "Go up, O Elam: besiege, O Media; all the sighing thereof have I made to cease." },
  ]},
  { num: 4, modern: "ASSYRIA", lashawan: "AHSHAWAR", biblical: "ASSHUR", note: "Kurds & Azerbaijanis", prophecies: [
    { ref: "Isaiah 10:12", text: "I will punish the fruit of the stout heart of the king of Assyria, and the glory of his high looks." },
    { ref: "Nahum 3:19", text: "There is no healing of thy bruise; thy wound is grievous." },
    { ref: "Zephaniah 2:13", text: "He will stretch out his hand against the north, and destroy Assyria." },
  ]},
  { num: 5, modern: "SYRIA", lashawan: "AHRAM", biblical: "ARAM", note: "Arameans", prophecies: [
    { ref: "Isaiah 17:1", text: "The burden of Damascus. Behold, Damascus is taken away from being a city, and it shall be a ruinous heap." },
    { ref: "Jeremiah 49:27", text: "I will kindle a fire in the wall of Damascus, and it shall consume the palaces of Benhadad." },
  ]},
  { num: 6, modern: "ARABS", lashawan: "YASHAMIAHLA", biblical: "ISHMAEL", note: "", prophecies: [
    { ref: "Genesis 16:12", text: "He will be a wild man; his hand will be against every man, and every man's hand against him." },
    { ref: "Genesis 21:18", text: "I will make him a great nation." },
  ]},
  { num: 7, modern: "CHINESE", lashawan: "MAWAAHBA", biblical: "MOAB", note: "", prophecies: [
    { ref: "Isaiah 15:1", text: "The burden of Moab. Because in the night Ar of Moab is laid waste, and brought to silence." },
    { ref: "Jeremiah 48:42", text: "Moab shall be destroyed from being a people, because he hath magnified himself against Yahawah." },
    { ref: "Zephaniah 2:9", text: "Surely Moab shall be as Sodom... a perpetual desolation." },
  ]},
  { num: 8, modern: "JAPANESE", lashawan: "IMAWAN", biblical: "AMMON", note: "", prophecies: [
    { ref: "Jeremiah 49:2", text: "I will cause an alarm of war to be heard in Rabbah of the Ammonites." },
    { ref: "Ezekiel 25:7", text: "I will stretch out mine hand upon thee, and will deliver thee for a spoil to the heathen." },
    { ref: "Zephaniah 2:9", text: "The children of Ammon as Gomorrah, even the breeding of nettles, and saltpits." },
  ]},
  { num: 9, modern: "ETHIOPIANS", lashawan: "KAWASH", biblical: "CUSH", note: "Sudan, Kenya, Somalia", prophecies: [
    { ref: "Isaiah 18:1-2", text: "Woe to the land shadowing with wings, which is beyond the rivers of Ethiopia." },
    { ref: "Zephaniah 2:12", text: "Ye Ethiopians also, ye shall be slain by my sword." },
    { ref: "Daniel 11:43", text: "The Libyans and the Ethiopians shall be at his steps." },
  ]},
  { num: 10, modern: "EGYPTIANS", lashawan: "MATAZARYAM", biblical: "MIZRAIM", note: "", prophecies: [
    { ref: "Ezekiel 29:15", text: "It shall be the basest of the kingdoms; neither shall it exalt itself any more above the nations." },
    { ref: "Isaiah 19:2", text: "I will set the Egyptians against the Egyptians: and they shall fight every one against his brother." },
    { ref: "Jeremiah 46:25-26", text: "I will punish the multitude of No, and Pharaoh, and Egypt." },
  ]},
  { num: 11, modern: "NORTH AFRICA", lashawan: "PAWAT", biblical: "PHUT", note: "", prophecies: [
    { ref: "Ezekiel 30:5", text: "Ethiopia, and Libya, and Lydia, and all the mingled people... shall fall with them by the sword." },
    { ref: "Nahum 3:9", text: "Ethiopia and Egypt were her strength, and it was infinite; Put and Lubim were thy helpers." },
  ]},
  { num: 12, modern: "SOUTH AFRICANS", lashawan: "KANAIN", biblical: "CANAAN", note: "", prophecies: [
    { ref: "Genesis 9:25", text: "Cursed be Canaan; a servant of servants shall he be unto his brethren." },
    { ref: "Zephaniah 2:5", text: "Woe unto the inhabitants of the sea coast... I will even destroy thee, that there shall be no inhabitant." },
  ]},
  { num: 13, modern: "TURKEY", lashawan: "GAMAR", biblical: "GOMER", note: "France & Italy initially", prophecies: [
    { ref: "Ezekiel 38:6", text: "Gomer, and all his bands; the house of Togarmah of the north quarters, and all his bands." },
  ]},
  { num: 14, modern: "RUSSIAN", lashawan: "MAGAWAG", biblical: "MAGOG", note: "Scythians Colossians 3:11", prophecies: [
    { ref: "Ezekiel 38:2-3", text: "Set thy face against Gog, the land of Magog... I am against thee, O Gog." },
    { ref: "Ezekiel 39:6", text: "I will send a fire on Magog, and among them that dwell carelessly in the isles." },
    { ref: "Revelation 20:8", text: "Gog and Magog, to gather them together to battle: the number of whom is as the sand of the sea." },
  ]},
  { num: 15, modern: "GREEK", lashawan: "YAWAN", biblical: "JAVAN", note: "", prophecies: [
    { ref: "Zechariah 9:13", text: "I have raised up thy sons, O Zion, against thy sons, O Greece." },
    { ref: "Daniel 8:21", text: "The rough goat is the king of Grecia." },
  ]},
  { num: 16, modern: "GERMAN", lashawan: "ASHKANAZ", biblical: "ASHKENAZI", note: "", prophecies: [
    { ref: "Jeremiah 51:27", text: "Call together against her the kingdoms of Ararat, Minni, and Ashchenaz." },
  ]},
  { num: 17, modern: "SPANISH", lashawan: "THARASHYASH", biblical: "TARSHISH", note: "", prophecies: [
    { ref: "Isaiah 60:9", text: "Surely the isles shall wait for me, and the ships of Tarshish first." },
    { ref: "Ezekiel 38:13", text: "Sheba, and Dedan, and the merchants of Tarshish... shall say unto thee, Art thou come to take a spoil?" },
  ]},
  { num: 18, modern: "CYPRUS", lashawan: "KATHAYAM", biblical: "KITTIM", note: "", prophecies: [
    { ref: "Numbers 24:24", text: "Ships shall come from the coast of Chittim, and shall afflict Asshur, and shall afflict Eber." },
    { ref: "Daniel 11:30", text: "For the ships of Chittim shall come against him." },
  ]},
];

export default function LashawanQadashPage() {
  const [selectedLetter, setSelectedLetter] = useState<number | null>(null);
  const [expandedNation, setExpandedNation] = useState<number | null>(null);
  const [expandedTribe, setExpandedTribe] = useState<number | null>(null);
  const [vocabSearch, setVocabSearch] = useState("");
  const [vocabLetter, setVocabLetter] = useState<string | null>(null);

  const filteredVocab = useMemo(() => {
    let list = HEBREW_VOCABULARY;
    if (vocabLetter) {
      list = list.filter((w) => w.english[0].toUpperCase() === vocabLetter);
    }
    if (vocabSearch.trim()) {
      const q = vocabSearch.trim().toLowerCase();
      list = list.filter(
        (w) => w.english.toLowerCase().includes(q) || w.lashawan.toLowerCase().includes(q)
      );
    }
    return list;
  }, [vocabSearch, vocabLetter]);

  const vocabLetters = useMemo(() => {
    const letters = new Set(HEBREW_VOCABULARY.map((w) => w.english[0].toUpperCase()));
    return Array.from(letters).sort();
  }, []);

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
          <Link href="/name-translator" className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-lg bg-primary/10 border border-primary/30 text-primary font-sans text-sm font-medium hover:bg-primary/20 transition-colors">
            <PenLine className="h-4 w-4" />
            Translate Names to Lashawan Qadash
          </Link>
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
              <BookOpen className="h-6 w-6 text-primary" />
              <h2 className="font-serif text-2xl font-bold text-foreground">Hebrew Words for Beginners</h2>
            </div>
            <p className="text-sm text-muted-foreground font-sans mb-4">
              {HEBREW_VOCABULARY.length} common words in Lashawan Qadash with their English translations. Search or browse by letter.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  data-testid="input-vocab-search"
                  placeholder="Search English or Lashawan Qadash..."
                  value={vocabSearch}
                  onChange={(e) => setVocabSearch(e.target.value)}
                  className="pl-9 font-sans"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1 mb-4">
              <button
                data-testid="button-vocab-all"
                onClick={() => setVocabLetter(null)}
                className={`text-xs font-sans px-2 py-1 rounded transition-colors ${
                  !vocabLetter
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-muted-foreground hover:bg-accent border border-border/50"
                }`}
              >
                All
              </button>
              {vocabLetters.map((l) => (
                <button
                  key={l}
                  data-testid={`button-vocab-letter-${l}`}
                  onClick={() => setVocabLetter(vocabLetter === l ? null : l)}
                  className={`text-xs font-sans px-2 py-1 rounded transition-colors ${
                    vocabLetter === l
                      ? "bg-primary text-primary-foreground font-semibold"
                      : "text-muted-foreground hover:bg-accent border border-border/50"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-border overflow-hidden shadow-md">
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                <table data-testid="table-vocab" className="w-full text-sm font-sans">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-primary/10 border-b border-border">
                      <th className="px-3 py-3 text-left font-semibold text-primary">English</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">Lashawan Qadash</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">Hebrew</th>
                      <th className="px-3 py-3 text-center font-semibold text-primary">Script</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary hidden sm:table-cell">Strong's</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredVocab.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground italic">
                          No words found matching your search.
                        </td>
                      </tr>
                    ) : (
                      filteredVocab.map((word, i) => (
                        <tr
                          key={`${word.english}-${i}`}
                          data-testid={`row-vocab-${i}`}
                          className="border-b border-border/50 hover:bg-primary/5 transition-colors"
                        >
                          <td className="px-3 py-2 text-foreground font-medium">{word.english}</td>
                          <td className="px-3 py-2 text-primary font-bold tracking-wide">{word.lashawan}</td>
                          <td className="px-3 py-2 text-foreground/80 italic">{word.transliteration || "—"}</td>
                          <td className="px-3 py-2 text-center text-lg" dir="rtl">{word.hebrew || "—"}</td>
                          <td className="px-3 py-2 text-muted-foreground text-xs font-mono hidden sm:table-cell">{word.strongs || "—"}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-sans mt-2 text-right">
              Showing {filteredVocab.length} of {HEBREW_VOCABULARY.length} words
            </p>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-4">
              <Shield className="h-6 w-6 text-primary" />
              <h2 className="font-serif text-2xl font-bold text-foreground">Nation of Yasharahla — The 12 Tribes</h2>
            </div>
            <p className="text-sm text-muted-foreground font-sans mb-4">
              The twelve sons of Jacob (Yaiqab) and their tribes, ordered by birth — in Lashawan Qadash, Ancient Hebrew, and Modern Hebrew.
            </p>
            <div className="rounded-xl border border-border overflow-hidden shadow-md">
              <div className="overflow-x-auto">
                <table data-testid="table-tribes" className="w-full text-sm font-sans">
                  <thead>
                    <tr className="bg-primary/10 border-b border-border">
                      <th className="px-3 py-3 text-left font-semibold text-primary w-8">#</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">Lashawan Qadash</th>
                      <th className="px-3 py-3 text-center font-semibold text-primary">Ancient Hebrew</th>
                      <th className="px-3 py-3 text-center font-semibold text-primary">Modern Hebrew</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">English</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">Mother</th>
                      <th className="px-3 py-3 text-left font-semibold text-primary">Meaning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TWELVE_TRIBES.map((tribe) => (
                      <Fragment key={tribe.num}>
                        <tr
                          data-testid={`row-tribe-${tribe.num}`}
                          onClick={() => setExpandedTribe(expandedTribe === tribe.num ? null : tribe.num)}
                          className="border-b border-border/50 hover:bg-primary/5 transition-colors cursor-pointer"
                        >
                          <td className="px-3 py-2.5 text-muted-foreground font-medium">{tribe.num}</td>
                          <td className="px-3 py-2.5 text-primary font-bold tracking-wide">{tribe.lashawan}</td>
                          <td className="px-3 py-2.5 text-center text-lg" dir="rtl">{tribe.ancient}</td>
                          <td className="px-3 py-2.5 text-center text-lg" dir="rtl">{tribe.modern}</td>
                          <td className="px-3 py-2.5 text-foreground font-medium">{tribe.english}</td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs">{tribe.mother}</td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs italic">
                            <div className="flex items-center justify-between gap-2">
                              <span>{tribe.meaning}</span>
                              {expandedTribe === tribe.num
                                ? <ChevronUp className="h-4 w-4 text-primary shrink-0" />
                                : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                              }
                            </div>
                          </td>
                        </tr>
                        {expandedTribe === tribe.num && (
                          <tr className="border-b border-border/50">
                            <td colSpan={7} className="px-4 py-3 bg-primary/5">
                              <div className="flex items-center gap-1.5 mb-2">
                                <ScrollText className="h-4 w-4 text-primary" />
                                <span className="text-xs font-sans font-semibold text-primary uppercase tracking-wider">Jacob's Blessing</span>
                                <ScriptureLink reference={tribe.verses} />
                              </div>
                              <div className="pl-2 border-l-2 border-primary/30">
                                <p className="text-sm font-serif text-foreground/90 italic leading-relaxed">{tribe.prophecy}</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-xl border border-border/50 bg-card">
              <h3 className="font-serif text-lg font-bold text-foreground mb-3">Half Tribes of Joseph (Yawasap)</h3>
              <p className="text-xs text-muted-foreground font-sans mb-3">
                Joseph's inheritance was divided between his two sons, Ephraim (Ahparyam) and Manasseh, forming two half-tribes.
              </p>
              <div className="overflow-x-auto">
                <table data-testid="table-half-tribes" className="w-full text-sm font-sans">
                  <thead>
                    <tr className="bg-primary/5 border-b border-border">
                      <th className="px-3 py-2.5 text-left font-semibold text-primary">Lashawan Qadash</th>
                      <th className="px-3 py-2.5 text-center font-semibold text-primary">Ancient Hebrew</th>
                      <th className="px-3 py-2.5 text-center font-semibold text-primary">Modern Hebrew</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-primary">English</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-primary">Father</th>
                      <th className="px-3 py-2.5 text-left font-semibold text-primary">Meaning</th>
                    </tr>
                  </thead>
                  <tbody>
                    {HALF_TRIBES.map((tribe) => (
                      <tr
                        key={tribe.english}
                        data-testid={`row-halftribe-${tribe.english.toLowerCase()}`}
                        className="border-b border-border/50 hover:bg-primary/5 transition-colors"
                      >
                        <td className="px-3 py-2.5 text-primary font-bold tracking-wide">{tribe.lashawan}</td>
                        <td className="px-3 py-2.5 text-center text-lg" dir="rtl">{tribe.ancient}</td>
                        <td className="px-3 py-2.5 text-center text-lg" dir="rtl">{tribe.modern}</td>
                        <td className="px-3 py-2.5 text-foreground font-medium">{tribe.english}</td>
                        <td className="px-3 py-2.5 text-muted-foreground text-xs">{tribe.father}</td>
                        <td className="px-3 py-2.5 text-muted-foreground text-xs italic">{tribe.meaning}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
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
                      <Fragment key={nation.num}>
                        <tr
                          data-testid={`row-nation-${nation.num}`}
                          onClick={() => setExpandedNation(expandedNation === nation.num ? null : nation.num)}
                          className="border-b border-border/50 hover:bg-primary/5 transition-colors cursor-pointer"
                        >
                          <td className="px-3 py-2.5 text-muted-foreground font-medium">{nation.num}</td>
                          <td className="px-3 py-2.5 text-foreground font-medium">{nation.modern}</td>
                          <td className="px-3 py-2.5 text-primary font-bold tracking-wide">{nation.lashawan}</td>
                          <td className="px-3 py-2.5 text-foreground">{nation.biblical}</td>
                          <td className="px-3 py-2.5 text-muted-foreground text-xs italic">
                            <div className="flex items-center justify-between gap-2">
                              <span>{nation.note || ""}</span>
                              {expandedNation === nation.num
                                ? <ChevronUp className="h-4 w-4 text-primary shrink-0" />
                                : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                              }
                            </div>
                          </td>
                        </tr>
                        {expandedNation === nation.num && (
                          <tr key={`prophecy-${nation.num}`} className="border-b border-border/50">
                            <td colSpan={5} className="px-4 py-3 bg-primary/5">
                              <div className="flex items-center gap-1.5 mb-2">
                                <ScrollText className="h-4 w-4 text-primary" />
                                <span className="text-xs font-sans font-semibold text-primary uppercase tracking-wider">Prophecies</span>
                              </div>
                              <div className="space-y-2">
                                {nation.prophecies.map((p) => (
                                  <div key={p.ref} className="pl-2 border-l-2 border-primary/30">
                                    <ScriptureLink reference={p.ref} />
                                    <p className="text-sm font-serif text-foreground/90 italic leading-relaxed mt-1">{p.text}</p>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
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
