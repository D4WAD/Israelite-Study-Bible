const SEXUAL_TERMS = [
  "porn", "pornography", "pornographic",
  "xxx", "x-rated", "xrated",
  "nude", "nudes", "nudity",
  "naked", "nakedness",
  "erotic", "erotica", "eroticism",
  "orgasm", "orgasmic",
  "masturbat", "masturbation",
  "fetish", "bdsm", "bondage",
  "stripper", "striptease",
  "escort service",
  "prostitut", "prostitution",
  "brothel",
  "hentai", "ecchi",
  "onlyfans", "only fans",
  "camgirl", "cam girl",
  "sexting",
  "blowjob", "blow job",
  "handjob", "hand job",
  "anal sex", "oral sex",
  "threesome", "foursome", "gangbang",
  "milf", "dilf",
  "dick pic", "dickpic",
  "booty call",
  "hookup", "hook up",
  "friends with benefits", "fwb",
  "one night stand",
  "sexual fantasy", "sexual desire",
  "sexually explicit",
  "intercourse",
  "fornication", "fornicating", "fornicator",
  "adultery", "adulterous", "adulterer", "adulteress",
  "seduction", "seduce", "seducing",
  "lust after", "lusting after",
  "sexual pleasure",
  "sexual act",
  "sexually aroused",
  "arousal",
  "genitals", "genitalia",
  "penis", "vagina", "clitoris",
  "breasts", "boobs", "titties", "tits",
  "buttocks", "butt cheeks",
  "sexual position",
  "doggy style", "missionary position",
  "cum", "cumshot",
  "ejaculat",
  "sexy", "sexier", "sexiest",
  "horny", "horniest",
  "whore", "slut", "skank",
  "nympho",
  "pervert", "perverted",
  "obscene", "obscenity",
  "vulgar", "vulgarity",
  "smut", "smutty",
  "lewd", "lewdness",
  "debauchery",
  "indecent",
  "risque",
  "raunchy",
];

const SEXUAL_PHRASES = [
  /\bsex\b(?!\s*(trafficking|trade|education|offender|abuse|assault|crime|slave|slavery))/i,
  /\bf[*\s]?u[*\s]?c[*\s]?k/i,
  /\bsh[*\s]?[i1][*\s]?t/i,
  /\ba[*\s]?s[*\s]?s\b/i,
  /\bd[*\s]?[i1][*\s]?c[*\s]?k\b/i,
  /\bp[*\s]?u[*\s]?s[*\s]?s[*\s]?y\b/i,
  /\bc[*\s]?o[*\s]?c[*\s]?k\b(?!\s*(crow|fight|rooster|pit))/i,
  /make\s+love/i,
  /sleep\s+with\s+(me|him|her|them|you)/i,
  /get\s+(laid|some)/i,
  /turn(s|ed|ing)?\s+me\s+on/i,
  /wanna\s+smash/i,
  /dtf\b/i,
  /send\s+(me\s+)?nudes/i,
  /come\s+to\s+bed/i,
];

const SCRIPTURE_EXCEPTIONS = [
  "song of solomon",
  "genesis 2",
  "genesis 38",
  "leviticus 18",
  "leviticus 20",
  "proverbs 5",
  "proverbs 6",
  "proverbs 7",
  "ezekiel 16",
  "ezekiel 23",
  "hosea",
  "1 corinthians 6",
  "1 corinthians 7",
  "hebrews 13:4",
  "matthew 5:28",
  "galatians 5:19",
  "revelation 17",
  "revelation 18",
];

function isScriptureContext(text: string): boolean {
  const lower = text.toLowerCase();
  return SCRIPTURE_EXCEPTIONS.some(ref => lower.includes(ref));
}

export function checkContent(text: string): { allowed: boolean; reason?: string } {
  if (!text || text.trim().length === 0) return { allowed: true };

  const lower = text.toLowerCase().trim();

  if (isScriptureContext(lower) && lower.length < 500) {
    return { allowed: true };
  }

  for (const term of SEXUAL_TERMS) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`\\b${escaped}`, "i");
    if (regex.test(lower)) {
      return {
        allowed: false,
        reason: "Your message contains inappropriate sexual content and cannot be posted. Please keep discussions respectful and appropriate for a Bible study community.",
      };
    }
  }

  for (const pattern of SEXUAL_PHRASES) {
    if (pattern.test(lower)) {
      return {
        allowed: false,
        reason: "Your message contains inappropriate language and cannot be posted. Please keep discussions respectful and appropriate for a Bible study community.",
      };
    }
  }

  return { allowed: true };
}
