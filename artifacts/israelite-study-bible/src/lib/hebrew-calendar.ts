export type MoonType = "dark" | "waxing_crescent" | "lighted";
export type SabbathType = "saturday" | "lunar";

export type HebrewMonth = {
  monthNumber: number;
  name: string;
  hebrewName: string;
  startDate: Date;
  endDate: Date;
  days: number;
};

export type FeastDate = {
  feastId: string;
  name: string;
  hebrewName: string;
  type: "sabbath" | "spring" | "fall" | "other" | "custom";
  gregorianDate: Date;
  endDate?: Date;
  hebrewMonth: number;
  hebrewDay: number;
  description: string;
  isLunarSabbath?: boolean;
};

export type CalendarSettings = {
  moonType: MoonType;
  sabbathType: SabbathType;
};

const SYNODIC_MONTH = 29.53058868;

const KNOWN_NEW_MOONS: number[] = [
  Date.UTC(2024, 0, 11, 11, 57),
  Date.UTC(2024, 1, 9, 22, 59),
  Date.UTC(2024, 2, 10, 9, 0),
  Date.UTC(2024, 3, 8, 18, 21),
  Date.UTC(2024, 4, 8, 3, 22),
  Date.UTC(2024, 5, 6, 12, 38),
  Date.UTC(2024, 6, 5, 22, 57),
  Date.UTC(2024, 7, 4, 11, 13),
  Date.UTC(2024, 8, 3, 1, 56),
  Date.UTC(2024, 9, 2, 18, 49),
  Date.UTC(2024, 10, 1, 12, 47),
  Date.UTC(2024, 11, 1, 6, 21),
  Date.UTC(2024, 11, 30, 22, 27),
];

function getNewMoonsForYear(year: number): Date[] {
  const refMoon = KNOWN_NEW_MOONS[0];
  const targetStart = Date.UTC(year, 0, 1);

  const diffDays = (targetStart - refMoon) / (24 * 60 * 60 * 1000);
  let startCycle = Math.floor(diffDays / SYNODIC_MONTH) - 2;

  const moons: Date[] = [];
  for (let i = startCycle; i < startCycle + 20; i++) {
    const moonTime = refMoon + i * SYNODIC_MONTH * 24 * 60 * 60 * 1000;
    const moonDate = new Date(moonTime);
    if (moonDate.getFullYear() >= year - 1 && moonDate.getFullYear() <= year + 1) {
      moons.push(moonDate);
    }
  }

  return moons;
}

function adjustForMoonType(date: Date, moonType: MoonType): Date {
  const adjusted = new Date(date.getTime());
  switch (moonType) {
    case "dark":
      return adjusted;
    case "waxing_crescent":
      adjusted.setDate(adjusted.getDate() + 2);
      return adjusted;
    case "lighted":
      adjusted.setDate(adjusted.getDate() + 15);
      return adjusted;
  }
}

function getSpringEquinox(year: number): Date {
  return new Date(year, 2, 20);
}

export function getHebrewMonths(year: number, moonType: MoonType): HebrewMonth[] {
  const newMoons = getNewMoonsForYear(year);
  const equinox = getSpringEquinox(year);

  let abibMoonIndex = -1;
  for (let i = 0; i < newMoons.length; i++) {
    const adjustedDate = adjustForMoonType(newMoons[i], moonType);
    if (adjustedDate >= equinox || (equinox.getTime() - adjustedDate.getTime()) < 15 * 24 * 60 * 60 * 1000) {
      const prevAdjusted = i > 0 ? adjustForMoonType(newMoons[i - 1], moonType) : null;
      if (prevAdjusted && prevAdjusted >= new Date(year, 2, 1)) {
        abibMoonIndex = i - 1;
      } else {
        abibMoonIndex = i;
      }
      break;
    }
  }

  if (abibMoonIndex === -1) {
    abibMoonIndex = newMoons.findIndex(m => m.getMonth() >= 2 && m.getFullYear() === year);
  }

  const monthNames = [
    { name: "Abib / Nisan", hebrewName: "אביב / ניסן" },
    { name: "Iyar", hebrewName: "אייר" },
    { name: "Sivan", hebrewName: "סיון" },
    { name: "Tammuz", hebrewName: "תמוז" },
    { name: "Av", hebrewName: "אב" },
    { name: "Elul", hebrewName: "אלול" },
    { name: "Tishri / Ethanim", hebrewName: "תשרי / אתנים" },
    { name: "Cheshvan", hebrewName: "חשון" },
    { name: "Kislev", hebrewName: "כסלו" },
    { name: "Tevet", hebrewName: "טבת" },
    { name: "Shevat", hebrewName: "שבט" },
    { name: "Adar", hebrewName: "אדר" },
    { name: "Adar II", hebrewName: "אדר ב" },
  ];

  const months: HebrewMonth[] = [];
  const totalMonths = abibMoonIndex + 13 <= newMoons.length ? 13 : 12;

  for (let i = 0; i < totalMonths && (abibMoonIndex + i) < newMoons.length - 1; i++) {
    const startMoon = adjustForMoonType(newMoons[abibMoonIndex + i], moonType);
    const endMoon = adjustForMoonType(newMoons[abibMoonIndex + i + 1], moonType);

    const startDate = new Date(startMoon.getFullYear(), startMoon.getMonth(), startMoon.getDate());
    const endDate = new Date(endMoon.getFullYear(), endMoon.getMonth(), endMoon.getDate() - 1);
    const days = Math.round((endDate.getTime() - startDate.getTime()) / (24 * 60 * 60 * 1000)) + 1;

    months.push({
      monthNumber: i + 1,
      name: monthNames[Math.min(i, monthNames.length - 1)].name,
      hebrewName: monthNames[Math.min(i, monthNames.length - 1)].hebrewName,
      startDate,
      endDate,
      days,
    });
  }

  return months;
}

function hebrewToGregorian(months: HebrewMonth[], monthNum: number, day: number): Date | null {
  const month = months.find(m => m.monthNumber === monthNum);
  if (!month) return null;
  const result = new Date(month.startDate);
  result.setDate(result.getDate() + day - 1);
  return result;
}

export function getLunarSabbaths(year: number, moonType: MoonType): FeastDate[] {
  const months = getHebrewMonths(year, moonType);
  const sabbaths: FeastDate[] = [];

  for (const month of months) {
    for (const day of [8, 15, 22, 29]) {
      const date = new Date(month.startDate);
      date.setDate(date.getDate() + day - 1);
      if (date <= month.endDate) {
        sabbaths.push({
          feastId: "lunar-sabbath",
          name: "Lunar Sabbath",
          hebrewName: "Shabbat",
          type: "sabbath",
          gregorianDate: date,
          hebrewMonth: month.monthNumber,
          hebrewDay: day,
          description: `Lunar Sabbath — ${month.name}, Day ${day}`,
          isLunarSabbath: true,
        });
      }
    }
  }

  return sabbaths;
}

export function getLeviticalFeasts(year: number, moonType: MoonType): FeastDate[] {
  const months = getHebrewMonths(year, moonType);
  if (months.length === 0) return [];

  const feasts: FeastDate[] = [];

  const passoverDate = hebrewToGregorian(months, 1, 14);
  if (passoverDate) {
    feasts.push({
      feastId: "passover",
      name: "Passover",
      hebrewName: "Pesach",
      type: "spring",
      gregorianDate: passoverDate,
      hebrewMonth: 1,
      hebrewDay: 14,
      description: "The Lamb is slain at twilight",
    });
  }

  for (let d = 15; d <= 21; d++) {
    const date = hebrewToGregorian(months, 1, d);
    if (date) {
      feasts.push({
        feastId: "unleavened-bread",
        name: d === 15 ? "Unleavened Bread (begins)" : d === 21 ? "Unleavened Bread (ends)" : "Unleavened Bread",
        hebrewName: "Chag HaMatzot",
        type: "spring",
        gregorianDate: date,
        hebrewMonth: 1,
        hebrewDay: d,
        description: d === 15 || d === 21 ? "Holy convocation — no servile work" : "Eat unleavened bread",
      });
    }
  }

  const unleavenedStart = hebrewToGregorian(months, 1, 15);
  if (unleavenedStart) {
    let firstfruits = new Date(unleavenedStart);
    const dayOfWeek = firstfruits.getDay();
    const daysUntilSunday = dayOfWeek === 0 ? 7 : 7 - dayOfWeek;
    firstfruits.setDate(firstfruits.getDate() + daysUntilSunday);

    feasts.push({
      feastId: "firstfruits",
      name: "Firstfruits",
      hebrewName: "Yom HaBikkurim",
      type: "spring",
      gregorianDate: firstfruits,
      hebrewMonth: 1,
      hebrewDay: 0,
      description: "Wave sheaf offering — the day after the Sabbath",
    });

    const pentecost = new Date(firstfruits);
    pentecost.setDate(pentecost.getDate() + 49);
    feasts.push({
      feastId: "pentecost",
      name: "Feast of Weeks / Pentecost",
      hebrewName: "Shavuot",
      type: "spring",
      gregorianDate: pentecost,
      hebrewMonth: 3,
      hebrewDay: 0,
      description: "50 days after Firstfruits — holy convocation",
    });
  }

  const trumpets = hebrewToGregorian(months, 7, 1);
  if (trumpets) {
    feasts.push({
      feastId: "trumpets",
      name: "Feast of Trumpets",
      hebrewName: "Yom Teruah",
      type: "fall",
      gregorianDate: trumpets,
      hebrewMonth: 7,
      hebrewDay: 1,
      description: "Blowing of the shofar — holy convocation",
    });
  }

  const atonement = hebrewToGregorian(months, 7, 10);
  if (atonement) {
    feasts.push({
      feastId: "atonement",
      name: "Day of Atonement",
      hebrewName: "Yom Kippur",
      type: "fall",
      gregorianDate: atonement,
      hebrewMonth: 7,
      hebrewDay: 10,
      description: "Afflict your souls — the most solemn day",
    });
  }

  for (let d = 15; d <= 21; d++) {
    const date = hebrewToGregorian(months, 7, d);
    if (date) {
      feasts.push({
        feastId: "tabernacles",
        name: d === 15 ? "Tabernacles (begins)" : d === 21 ? "Tabernacles (ends)" : "Tabernacles",
        hebrewName: "Sukkot",
        type: "fall",
        gregorianDate: date,
        hebrewMonth: 7,
        hebrewDay: d,
        description: d === 15 ? "Holy convocation — dwell in booths" : "Dwell in booths",
      });
    }
  }

  const lastGreatDay = hebrewToGregorian(months, 7, 22);
  if (lastGreatDay) {
    feasts.push({
      feastId: "last-great-day",
      name: "The Last Great Day",
      hebrewName: "Shemini Atzeret",
      type: "fall",
      gregorianDate: lastGreatDay,
      hebrewMonth: 7,
      hebrewDay: 22,
      description: "Solemn assembly — holy convocation",
    });
  }

  for (let d = 25; d <= 32; d++) {
    const date = hebrewToGregorian(months, 9, d <= 30 ? d : d - 30 + 30);
    if (!date && d > 30) {
      const overflow = hebrewToGregorian(months, 10, d - 30);
      if (overflow) {
        feasts.push({
          feastId: "feast-of-dedication",
          name: d === 32 ? "Dedication (ends)" : "Dedication",
          hebrewName: "Chanukah",
          type: "other",
          gregorianDate: overflow,
          hebrewMonth: 10,
          hebrewDay: d - 30,
          description: "Feast of Lights — Temple rededication",
        });
      }
    } else if (date) {
      feasts.push({
        feastId: "feast-of-dedication",
        name: d === 25 ? "Dedication (begins)" : "Dedication",
        hebrewName: "Chanukah",
        type: "other",
        gregorianDate: date,
        hebrewMonth: 9,
        hebrewDay: d,
        description: "Feast of Lights — Temple rededication",
      });
    }
  }

  const lastMonth = months.length >= 13 ? 13 : 12;

  const nicanor = hebrewToGregorian(months, lastMonth, 13);
  if (nicanor) {
    feasts.push({
      feastId: "day-of-nicanor",
      name: "Day of Nicanor",
      hebrewName: "Yom Nikanor",
      type: "other",
      gregorianDate: nicanor,
      hebrewMonth: lastMonth,
      hebrewDay: 13,
      description: "Victory of Judas Maccabeus",
    });
  }

  for (let d = 14; d <= 15; d++) {
    const date = hebrewToGregorian(months, lastMonth, d);
    if (date) {
      feasts.push({
        feastId: "purim",
        name: d === 14 ? "Purim (Day 1)" : "Purim (Day 2)",
        hebrewName: "Purim",
        type: "other",
        gregorianDate: date,
        hebrewMonth: lastMonth,
        hebrewDay: d,
        description: "Deliverance through Queen Esther",
      });
    }
  }

  const simon = hebrewToGregorian(months, 2, 18);
  if (simon) {
    feasts.push({
      feastId: "day-of-simon",
      name: "Day of Simon",
      hebrewName: "Yom Shimon",
      type: "other",
      gregorianDate: simon,
      hebrewMonth: 2,
      hebrewDay: 18,
      description: "Cleansing of the citadel",
    });
  }

  for (const month of months) {
    feasts.push({
      feastId: "new-moon",
      name: `New Moon (Month ${month.monthNumber})`,
      hebrewName: "Rosh Chodesh",
      type: "other",
      gregorianDate: month.startDate,
      hebrewMonth: month.monthNumber,
      hebrewDay: 1,
      description: `Beginning of ${month.name}`,
    });
  }

  return feasts.sort((a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime());
}

export function getAllFeastsForMonth(
  year: number,
  month: number,
  settings: CalendarSettings
): FeastDate[] {
  const feasts = getLeviticalFeasts(year, settings.moonType).filter(f =>
    f.gregorianDate.getFullYear() === year && f.gregorianDate.getMonth() === month
  );

  if (settings.sabbathType === "lunar") {
    const lunarSabbaths = getLunarSabbaths(year, settings.moonType).filter(f =>
      f.gregorianDate.getFullYear() === year && f.gregorianDate.getMonth() === month
    );
    feasts.push(...lunarSabbaths);
  }

  return feasts.sort((a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime());
}

export function getUpcomingFeasts(
  settings: CalendarSettings,
  daysAhead: number = 7
): FeastDate[] {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endDate = new Date(today);
  endDate.setDate(endDate.getDate() + daysAhead);

  const allFeasts = getLeviticalFeasts(now.getFullYear(), settings.moonType);
  let upcoming = allFeasts.filter(f => f.gregorianDate >= today && f.gregorianDate <= endDate);

  if (settings.sabbathType === "lunar") {
    const lunarSabbaths = getLunarSabbaths(now.getFullYear(), settings.moonType)
      .filter(f => f.gregorianDate >= today && f.gregorianDate <= endDate);
    upcoming.push(...lunarSabbaths);
  } else {
    const sabbathsCurrentMonth = getWeeklySabbaths(now.getFullYear(), now.getMonth());
    const nextMonth = now.getMonth() === 11 ? 0 : now.getMonth() + 1;
    const nextYear = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
    const sabbathsNextMonth = getWeeklySabbaths(nextYear, nextMonth);
    const allSabbaths = [...sabbathsCurrentMonth, ...sabbathsNextMonth];

    const sabbaths = allSabbaths
      .filter(d => d >= today && d <= endDate)
      .map(d => ({
        feastId: "weekly-sabbath",
        name: "Weekly Sabbath",
        hebrewName: "Shabbat",
        type: "sabbath" as const,
        gregorianDate: d,
        hebrewMonth: 0,
        hebrewDay: 0,
        description: "The seventh-day rest — sunset Friday to sunset Saturday",
      }));
    upcoming.push(...sabbaths);
  }

  return upcoming.sort((a, b) => a.gregorianDate.getTime() - b.gregorianDate.getTime());
}

export function getWeeklySabbaths(year: number, month: number): Date[] {
  const sabbaths: Date[] = [];
  const date = new Date(year, month, 1);
  while (date.getDay() !== 6) {
    date.setDate(date.getDate() + 1);
  }
  while (date.getMonth() === month) {
    sabbaths.push(new Date(date));
    date.setDate(date.getDate() + 7);
  }
  return sabbaths;
}

export function getMoonTypeLabel(moonType: MoonType, language?: string): string {
  if (language === "es") {
    switch (moonType) {
      case "dark": return "Luna Oscura (Luna Nueva Astronómica)";
      case "waxing_crescent": return "Creciente (Primer Destello Visible)";
      case "lighted": return "Luna Iluminada (Luna Llena)";
    }
  }
  switch (moonType) {
    case "dark": return "Dark Moon (Astronomical New Moon)";
    case "waxing_crescent": return "Waxing Crescent (First Visible Sliver)";
    case "lighted": return "Lighted Moon (Full Moon)";
  }
}

export function getSabbathTypeLabel(sabbathType: SabbathType, language?: string): string {
  if (language === "es") {
    switch (sabbathType) {
      case "saturday": return "Sábado (7.o Día)";
      case "lunar": return "Shabat Lunares (8, 15, 22, 29)";
    }
  }
  switch (sabbathType) {
    case "saturday": return "Saturday (7th Day)";
    case "lunar": return "Lunar Sabbaths (8th, 15th, 22nd, 29th)";
  }
}

export function formatHebrewDate(feast: FeastDate, months: HebrewMonth[]): string {
  const month = months.find(m => m.monthNumber === feast.hebrewMonth);
  if (!month || feast.hebrewDay === 0) return "";
  return `${month.name}, Day ${feast.hebrewDay}`;
}

export const DEFAULT_SETTINGS: CalendarSettings = {
  moonType: "dark",
  sabbathType: "saturday",
};

export function loadCalendarSettings(): CalendarSettings {
  try {
    const stored = localStorage.getItem("isb_calendar_settings");
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...DEFAULT_SETTINGS, ...parsed };
    }
  } catch {}
  return { ...DEFAULT_SETTINGS };
}

export function saveCalendarSettings(settings: CalendarSettings): void {
  localStorage.setItem("isb_calendar_settings", JSON.stringify(settings));
}
