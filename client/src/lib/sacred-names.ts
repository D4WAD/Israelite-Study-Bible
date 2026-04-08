import type { SacredNameStyle, CustomSacredNames } from "./version-context";

export function transformDeep<T>(obj: T, style: SacredNameStyle, custom?: CustomSacredNames): T {
  if (style === "yahawah") return obj;
  if (typeof obj === "string") return transformSacredNames(obj, style, custom) as T;
  if (Array.isArray(obj)) return obj.map(item => transformDeep(item, style, custom)) as T;
  if (obj && typeof obj === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(obj)) {
      if (key === "slug" || key === "id" || key === "scriptures" || key === "calledIn" || key === "scripture") {
        result[key] = val;
      } else {
        result[key] = transformDeep(val, style, custom);
      }
    }
    return result as T;
  }
  return obj;
}

export function transformSacredNames(
  text: string,
  style: SacredNameStyle,
  custom?: CustomSacredNames
): string {
  if (!text || style === "yahawah") return text;

  let t = text;

  if (style === "yahuah") {
    t = t.replace(/YAHAWASHI/g, "YAHUSHA");
    t = t.replace(/Yahawashi/g, "Yahusha");
    t = t.replace(/yahawashi/g, "yahusha");
    t = t.replace(/\bYahawah\b/g, "Yahuah");
    t = t.replace(/\bYAHAWAH\b/g, "YAHUAH");
    t = t.replace(/\byahawah\b/g, "yahuah");
    t = t.replace(/Ahlahayam/g, "Elohim");
    t = t.replace(/ahlahayam/g, "elohim");
    t = t.replace(/AHLAHAYAM/g, "ELOHIM");
    t = t.replace(/Yasharahla/g, "Yisrael");
    t = t.replace(/YASHARAHLA/g, "YISRAEL");
    t = t.replace(/Yasharahlites/g, "Yisraelites");
    t = t.replace(/Yasharahlite/g, "Yisraelite");
    t = t.replace(/Ahlawah/g, "Eloah");
    t = t.replace(/ahlawah/g, "eloah");
    t = t.replace(/AHLAWAH/g, "ELOAH");
    t = t.replace(/Ahdawan/g, "Adonai");
    t = t.replace(/ahdawan/g, "adonai");
    t = t.replace(/Ahdan/g, "Adon");
    t = t.replace(/ahdan/g, "adon");
    t = t.replace(/Ahla/g, "El");
    t = t.replace(/ahla/g, "el");
  } else if (style === "custom" && custom) {
    const { god, messiah, elohim, israel } = custom;
    if (messiah) {
      t = t.replace(/YAHAWASHI/g, messiah.toUpperCase());
      t = t.replace(/Yahawashi/g, messiah);
      t = t.replace(/yahawashi/g, messiah.toLowerCase());
    }
    if (god) {
      t = t.replace(/\bYahawah\b/g, god);
      t = t.replace(/\bYAHAWAH\b/g, god.toUpperCase());
      t = t.replace(/\byahawah\b/g, god.toLowerCase());
    }
    if (elohim) {
      t = t.replace(/Ahlahayam/g, elohim);
      t = t.replace(/ahlahayam/g, elohim.toLowerCase());
      t = t.replace(/AHLAHAYAM/g, elohim.toUpperCase());
    }
    if (israel) {
      t = t.replace(/Yasharahla/g, israel);
      t = t.replace(/YASHARAHLA/g, israel.toUpperCase());
      t = t.replace(/Yasharahlites/g, israel + (israel.endsWith("l") ? "ites" : "s"));
      t = t.replace(/Yasharahlite/g, israel + (israel.endsWith("l") ? "ite" : ""));
    }
  }

  return t;
}
