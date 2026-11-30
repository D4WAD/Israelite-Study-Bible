import rawPlan from "../../../attached_assets/0_isb-chronological-study-plan_1795482204704.json";
import { z } from "zod";
import type { StudyPlan } from "@shared/study-plan";

const readingSchema = z.object({
  book_code: z.string(), start_chapter: z.number().int().positive(), end_chapter: z.number().int().positive(),
  start_verse: z.number().int().positive().optional(), end_verse: z.number().int().positive().optional(),
}).refine(r => r.end_chapter >= r.start_chapter);
const schema = z.object({
  id: z.string(), title: z.string(), subtitle: z.string(), description: z.string(), pacing: z.string(),
  session_count: z.number(), book_count: z.number(), chapter_count: z.number(),
  chronology_method: z.string(), reference_mapping: z.string(),
  eras: z.array(z.object({ id: z.string(), title: z.string(), sessions: z.array(z.object({
    id: z.string(), sequence: z.number(), title: z.string(), study_question: z.string().optional(),
    placement_note: z.string().optional(), readings: z.array(readingSchema).min(1),
  })) })),
});
export const studyPlan = schema.parse(rawPlan);
export const planSessions = studyPlan.eras.flatMap(e => e.sessions);
if (planSessions.length !== studyPlan.session_count || new Set(planSessions.map(s => s.id)).size !== planSessions.length) {
  throw new Error("Study plan session count or identifiers are invalid");
}

// Explicit code mapping avoids fuzzy matches (e.g. John versus 1 John).
export const STUDY_BOOK_NAMES: Record<string, string> = {
  Gen:"Genesis",Exod:"Exodus",Lev:"Leviticus",Num:"Numbers",Deut:"Deuteronomy",Josh:"Joshua",Judg:"Judges",Ruth:"Ruth",
  "1Sam":"1 Samuel","2Sam":"2 Samuel","1Kgs":"1 Kings","2Kgs":"2 Kings","1Chr":"1 Chronicles","2Chr":"2 Chronicles",
  Ezra:"Ezra",Neh:"Nehemiah",Esth:"Esther",Job:"Job",Ps:"Psalms",Prov:"Proverbs",Eccl:"Ecclesiastes",
  Song:"Solomon's Song",Isa:"Isaiah",Jer:"Jeremiah",Lam:"Lamentations",Ezek:"Ezekiel",Dan:"Daniel",
  Hos:"Hosea",Joel:"Joel",Amos:"Amos",Obad:"Obadiah",Jonah:"Jonah",Mic:"Micah",Nah:"Nahum",Hab:"Habakkuk",
  Zeph:"Zephaniah",Hag:"Haggai",Zech:"Zechariah",Mal:"Malachi",Matt:"Matthew",Mark:"Mark",Luke:"Luke",John:"John",
  Acts:"Acts",Rom:"Romans","1Cor":"1 Corinthians","2Cor":"2 Corinthians",Gal:"Galatians",Eph:"Ephesians",Phil:"Philippians",
  Col:"Colossians","1Thess":"1 Thessalonians","2Thess":"2 Thessalonians","1Tim":"1 Timothy","2Tim":"2 Timothy",
  Titus:"Titus",Phlm:"Philemon",Heb:"Hebrews",Jas:"James","1Pet":"1 Peter","2Pet":"2 Peter","1John":"1 John",
  "2John":"2 John","3John":"3 John",Jude:"Jude",Rev:"Revelation","1Esd":"1 Esdras","2Esd":"2 Esdras",
  Tob:"Tobit",Jdt:"Judith",AddEsth:"Additions to Esther",Wis:"Wisdom of Solomon",Sir:"Sirach",Bar:"Baruch",
  SgThree:"Prayer of Azariah",Sus:"Susanna",Bel:"Bel and the Dragon",PrMan:"Prayer of Manasseh",
  "1Macc":"1 Maccabees","2Macc":"2 Maccabees",
};

export function mapStudyPlan(books: { id: number; name: string }[], bounds: { book_id: number; chapter: number; first_verse: number; last_verse: number }[]): StudyPlan {
  return {
    ...studyPlan,
    eras: studyPlan.eras.map(era => ({ ...era, sessions: era.sessions.map(session => ({
      ...session, readings: session.readings.map(reading => {
        const name = STUDY_BOOK_NAMES[reading.book_code];
        const book = books.find(b => b.name.replace(/\s*\([^)]*\)/g, "").trim() === name);
        const chapters = bounds.filter(b => b.book_id === book?.id);
        let valid = !!book;
        for (let chapter = reading.start_chapter; chapter <= reading.end_chapter; chapter++) {
          const bound = chapters.find(c => c.chapter === chapter);
          if (!bound || (chapter === reading.start_chapter && reading.start_verse && (reading.start_verse < bound.first_verse || reading.start_verse > bound.last_verse)) ||
              (chapter === reading.end_chapter && reading.end_verse && reading.end_verse > bound.last_verse)) valid = false;
        }
        const start = `${reading.start_chapter}${reading.start_verse ? `:${reading.start_verse}` : ""}`;
        const end = `${reading.end_chapter}${reading.end_verse ? `:${reading.end_verse}` : ""}`;
        return { ...reading, label: `${reading.book_code === "SgThree" ? "Song of the Three Holy Children" : name || reading.book_code} ${start}${end !== start ? `–${end}` : ""}`,
          href: valid ? `/?book=${book!.id}&chapter=${reading.start_chapter}${reading.start_verse ? `&verse=${reading.start_verse}` : ""}` : null,
          mappingNote: !valid ? "This passage is not available in this edition; no substitute passage has been linked." :
            reading.book_code === "SgThree" ? "Included as Prayer of Azariah in this edition." : undefined,
        };
      }),
    })) })),
  };
}
