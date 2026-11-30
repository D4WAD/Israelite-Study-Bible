import type { FeastDate } from "./hebrew-calendar";
/* eslint-disable @typescript-eslint/no-explicit-any */
export const FEAST_NAME_ES: Record<string, string> = {
  "Passover": "Pascua",
  "Unleavened Bread": "Panes sin Levadura",
  "Unleavened Bread (begins)": "Panes sin Levadura (comienza)",
  "Unleavened Bread (ends)": "Panes sin Levadura (termina)",
  "Firstfruits": "Primicias",
  "Feast of Weeks / Pentecost": "Fiesta de las Semanas / Pentecostés",
  "Feast of Trumpets": "Fiesta de las Trompetas",
  "Day of Atonement": "Día de la Expiación",
  "Tabernacles": "Tabernáculos",
  "Tabernacles (begins)": "Tabernáculos (comienza)",
  "Tabernacles (ends)": "Tabernáculos (termina)",
  "The Last Great Day": "El Último Gran Día",
  "Dedication": "Dedicación",
  "Dedication (begins)": "Dedicación (comienza)",
  "Dedication (ends)": "Dedicación (termina)",
  "Day of Nicanor": "Día de Nicanor",
  "Purim (Day 1)": "Purim (Día 1)",
  "Purim (Day 2)": "Purim (Día 2)",
  "Day of Simon": "Día de Simón",
  "Sabbath": "Shabat",
  "Weekly Sabbath": "Shabat Semanal",
};

export const FEAST_DESC_ES: Record<string, string> = {
  "The Lamb is slain at twilight": "El cordero es sacrificado al atardecer",
  "Holy convocation — no servile work": "Santa convocación — no hacer trabajo servil",
  "Eat unleavened bread": "Comer pan sin levadura",
  "Wave sheaf offering — the day after the Sabbath": "Ofrenda de la gavilla mecida — el día después del Shabat",
  "50 days after Firstfruits — holy convocation": "50 días después de Primicias — santa convocación",
  "Blowing of the shofar — holy convocation": "Toque del shofar — santa convocación",
  "Afflict your souls — the most solemn day": "Afligid vuestras almas — el día más solemne",
  "Holy convocation — dwell in booths": "Santa convocación — habitar en cabañas",
  "Dwell in booths": "Habitar en cabañas",
  "Solemn assembly — holy convocation": "Asamblea solemne — santa convocación",
  "Feast of Lights — Temple rededication": "Fiesta de las Luces — rededicación del Templo",
  "Victory of Judas Maccabeus": "Victoria de Judas Macabeo",
  "Deliverance through Queen Esther": "Liberación a través de la Reina Ester",
  "Cleansing of the citadel": "Limpieza de la ciudadela",
  "The seventh-day rest — sunset Friday to sunset Saturday": "El descanso del séptimo día — puesta del sol del viernes a puesta del sol del sábado",
};

export function translateFeastName(name: string, language: string): string {
  if (language !== "es") return name;
  if (FEAST_NAME_ES[name]) return FEAST_NAME_ES[name];
  const newMoonMatch = name.match(/^New Moon \(Month (\d+)\)$/);
  if (newMoonMatch) return `Luna Nueva (Mes ${newMoonMatch[1]})`;
  const lunarSabbathMatch = name.match(/^Lunar Sabbath/);
  if (lunarSabbathMatch) return name.replace("Lunar Sabbath", "Shabat Lunar");
  return name;
}

export function translateFeastDesc(desc: string, language: string): string {
  if (language !== "es") return desc;
  if (FEAST_DESC_ES[desc]) return FEAST_DESC_ES[desc];
  const beginMatch = desc.match(/^Beginning of (.+)$/);
  if (beginMatch) return `Comienzo de ${beginMatch[1]}`;
  const lunarMatch = desc.match(/^Lunar Sabbath — (.+), Day (\d+)$/);
  if (lunarMatch) return `Shabat Lunar — ${lunarMatch[1]}, Día ${lunarMatch[2]}`;
  return desc;
}

export const FEAST_NAME_MAP: Record<string, string> = {
  "passover": "passover",
  "pesach": "passover",
  "unleavened bread": "unleavened-bread",
  "feast of unleavened bread": "unleavened-bread",
  "chag hamatzot": "unleavened-bread",
  "firstfruits": "firstfruits",
  "yom habikkurim": "firstfruits",
  "pentecost": "pentecost",
  "feast of weeks": "pentecost",
  "shavuot": "pentecost",
  "trumpets": "trumpets",
  "feast of trumpets": "trumpets",
  "yom teruah": "trumpets",
  "atonement": "atonement",
  "day of atonement": "atonement",
  "yom kippur": "atonement",
  "tabernacles": "tabernacles",
  "feast of tabernacles": "tabernacles",
  "sukkot": "tabernacles",
  "last great day": "last-great-day",
  "the last great day": "last-great-day",
  "shemini atzeret": "last-great-day",
  "dedication": "feast-of-dedication",
  "feast of dedication": "feast-of-dedication",
  "chanukah": "feast-of-dedication",
  "hanukkah": "feast-of-dedication",
};

export function matchCustomToLevitical(customName: string): string | null {
  const normalized = customName.toLowerCase().trim();
  if (FEAST_NAME_MAP[normalized]) return FEAST_NAME_MAP[normalized];
  for (const [key, feastId] of Object.entries(FEAST_NAME_MAP)) {
    if (normalized.includes(key) || key.includes(normalized)) return feastId;
  }
  return null;
}

export function applyCustomFeastOverrides(feasts: FeastDate[], customFeasts: any[]): FeastDate[] {
  const overrides = new Map<string, Date>();
  const unmatched: any[] = [];

  for (const cf of customFeasts) {
    const matchedId = matchCustomToLevitical(cf.name);
    if (matchedId) {
      overrides.set(matchedId, new Date(cf.date + "T00:00:00"));
    } else {
      unmatched.push(cf);
    }
  }

  const result: FeastDate[] = [];
  const replacedIds = new Set<string>();

  for (const f of feasts) {
    const override = overrides.get(f.feastId);
    if (override) {
      if (!replacedIds.has(f.feastId)) {
        replacedIds.add(f.feastId);
        result.push({ ...f, gregorianDate: override });
      }
    } else {
      result.push(f);
    }
  }

  for (const cf of unmatched) {
    const startDate = new Date(cf.date + "T00:00:00");
    if (cf.endDate) {
      const endDate = new Date(cf.endDate + "T00:00:00");
      const current = new Date(startDate);
      while (current <= endDate) {
        result.push({
          feastId: `custom-${cf.id}`,
          name: cf.name,
          hebrewName: cf.hebrewName || "",
          type: "custom" as const,
          gregorianDate: new Date(current),
          hebrewMonth: 0,
          hebrewDay: 0,
          description: cf.description || "",
        });
        current.setDate(current.getDate() + 1);
      }
    } else {
      result.push({
        feastId: `custom-${cf.id}`,
        name: cf.name,
        hebrewName: cf.hebrewName || "",
        type: "custom" as const,
        gregorianDate: startDate,
        hebrewMonth: 0,
        hebrewDay: 0,
        description: cf.description || "",
      });
    }
  }

  return result;
}
