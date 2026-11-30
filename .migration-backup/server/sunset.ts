import { storage } from "./storage";
import { sendPushToUser } from "./push";
import { acquireAccountLease, AccountDeletionError } from "./account-lifecycle";

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

function julianDay(year: number, month: number, day: number): number {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  const A = Math.floor(year / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (year + 4716)) + Math.floor(30.6001 * (month + 1)) + day + B - 1524.5;
}

function julianCentury(jd: number): number {
  return (jd - 2451545.0) / 36525.0;
}

function solarMeanAnomaly(T: number): number {
  return 357.52911 + T * (35999.05029 - 0.0001537 * T);
}

function solarMeanLongitude(T: number): number {
  let L0 = 280.46646 + T * (36000.76983 + 0.0003032 * T);
  while (L0 > 360) L0 -= 360;
  while (L0 < 0) L0 += 360;
  return L0;
}

function equationOfCenter(T: number): number {
  const M = solarMeanAnomaly(T) * RAD;
  return (
    Math.sin(M) * (1.9146 - T * (0.004817 + 0.000014 * T)) +
    Math.sin(2 * M) * (0.019993 - 0.000101 * T) +
    Math.sin(3 * M) * 0.00029
  );
}

function solarApparentLongitude(T: number): number {
  const L0 = solarMeanLongitude(T);
  const C = equationOfCenter(T);
  const omega = 125.04 - 1934.136 * T;
  return L0 + C - 0.00569 - 0.00478 * Math.sin(omega * RAD);
}

function obliquityCorrection(T: number): number {
  const e0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const omega = 125.04 - 1934.136 * T;
  return e0 + 0.00256 * Math.cos(omega * RAD);
}

function solarDeclination(T: number): number {
  const lambda = solarApparentLongitude(T) * RAD;
  const epsilon = obliquityCorrection(T) * RAD;
  return Math.asin(Math.sin(epsilon) * Math.sin(lambda)) * DEG;
}

function equationOfTime(T: number): number {
  const epsilon = obliquityCorrection(T) * RAD;
  const L0 = solarMeanLongitude(T) * RAD;
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const M = solarMeanAnomaly(T) * RAD;

  let y = Math.tan(epsilon / 2);
  y *= y;

  const eqTime =
    y * Math.sin(2 * L0) -
    2 * e * Math.sin(M) +
    4 * e * y * Math.sin(M) * Math.cos(2 * L0) -
    0.5 * y * y * Math.sin(4 * L0) -
    1.25 * e * e * Math.sin(2 * M);

  return eqTime * 4 * DEG;
}

function hourAngleSunset(lat: number, declination: number): number | null {
  const latRad = lat * RAD;
  const declRad = declination * RAD;
  const zenith = 90.833;
  const cosHA =
    (Math.cos(zenith * RAD) / (Math.cos(latRad) * Math.cos(declRad))) -
    Math.tan(latRad) * Math.tan(declRad);

  if (cosHA > 1 || cosHA < -1) return null;
  return Math.acos(cosHA) * DEG;
}

export function getSunsetTimeUTC(lat: number, lng: number, year: number, month: number, day: number): Date | null {
  const jd = julianDay(year, month, day);
  const T = julianCentury(jd);
  const eqTime = equationOfTime(T);
  const decl = solarDeclination(T);
  const ha = hourAngleSunset(lat, decl);
  if (ha === null) return null;

  const solarNoon = (720 - 4 * lng - eqTime) / 1440;
  const sunsetFraction = solarNoon + (ha * 4) / 1440;
  const minutesUTC = sunsetFraction * 24 * 60;

  const result = new Date(Date.UTC(year, month - 1, day));
  result.setUTCMinutes(result.getUTCMinutes() + Math.round(minutesUTC));
  return result;
}

const SYNODIC_MONTH = 29.53058868;
const KNOWN_NEW_MOON_REF = Date.UTC(2024, 0, 11, 11, 57);

function getNewMoonsForYear(year: number): Date[] {
  const targetStart = Date.UTC(year, 0, 1);
  const diffDays = (targetStart - KNOWN_NEW_MOON_REF) / (24 * 60 * 60 * 1000);
  let startCycle = Math.floor(diffDays / SYNODIC_MONTH) - 2;
  const moons: Date[] = [];
  for (let i = startCycle; i < startCycle + 20; i++) {
    const moonTime = KNOWN_NEW_MOON_REF + i * SYNODIC_MONTH * 24 * 60 * 60 * 1000;
    const moonDate = new Date(moonTime);
    if (moonDate.getFullYear() >= year - 1 && moonDate.getFullYear() <= year + 1) {
      moons.push(moonDate);
    }
  }
  return moons;
}

function getAbibMonth(year: number): Date {
  const newMoons = getNewMoonsForYear(year);
  const equinox = new Date(year, 2, 20);
  for (let i = 0; i < newMoons.length; i++) {
    if (newMoons[i] >= equinox || (equinox.getTime() - newMoons[i].getTime()) < 15 * 24 * 60 * 60 * 1000) {
      const prev = i > 0 ? newMoons[i - 1] : null;
      if (prev && prev >= new Date(year, 2, 1)) return prev;
      return newMoons[i];
    }
  }
  return newMoons.find(m => m.getMonth() >= 2 && m.getFullYear() === year) || newMoons[0];
}

function hebrewMonthStart(year: number, monthNum: number): Date {
  const abibStart = getAbibMonth(year);
  const newMoons = getNewMoonsForYear(year);
  const abibIdx = newMoons.findIndex(m => Math.abs(m.getTime() - abibStart.getTime()) < 2 * 24 * 60 * 60 * 1000);
  if (abibIdx === -1) return abibStart;
  const targetIdx = abibIdx + monthNum - 1;
  if (targetIdx >= 0 && targetIdx < newMoons.length) return newMoons[targetIdx];
  return abibStart;
}

function hebrewToGregorian(year: number, monthNum: number, dayNum: number): Date {
  const monthStart = hebrewMonthStart(year, monthNum);
  const result = new Date(monthStart);
  result.setDate(result.getDate() + dayNum - 1);
  return result;
}

type FeastInfo = { name: string; hebrewMonth: number; hebrewDay: number; id: string };

const LEVITICAL_FEASTS: FeastInfo[] = [
  { id: "passover", name: "Passover (Pesach)", hebrewMonth: 1, hebrewDay: 14 },
  { id: "unleavened-bread-start", name: "Unleavened Bread", hebrewMonth: 1, hebrewDay: 15 },
  { id: "unleavened-bread-end", name: "Unleavened Bread (ends)", hebrewMonth: 1, hebrewDay: 21 },
  { id: "trumpets", name: "Feast of Trumpets (Yom Teruah)", hebrewMonth: 7, hebrewDay: 1 },
  { id: "atonement", name: "Day of Atonement (Yom Kippur)", hebrewMonth: 7, hebrewDay: 10 },
  { id: "tabernacles-start", name: "Tabernacles (Sukkot)", hebrewMonth: 7, hebrewDay: 15 },
  { id: "tabernacles-end", name: "Tabernacles (ends)", hebrewMonth: 7, hebrewDay: 21 },
  { id: "last-great-day", name: "The Last Great Day (Shemini Atzeret)", hebrewMonth: 7, hebrewDay: 22 },
];

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function getLocalDateParts(date: Date, timezone?: string): { year: number; month: number; day: number; weekday: number } {
  if (timezone) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        year: "numeric",
        month: "numeric",
        day: "numeric",
        weekday: "short",
      }).formatToParts(date);
      const yearPart = parts.find(p => p.type === "year");
      const monthPart = parts.find(p => p.type === "month");
      const dayPart = parts.find(p => p.type === "day");
      const weekdayPart = parts.find(p => p.type === "weekday");
      const weekdayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      return {
        year: parseInt(yearPart?.value || String(date.getFullYear())),
        month: parseInt(monthPart?.value || String(date.getMonth() + 1)),
        day: parseInt(dayPart?.value || String(date.getDate())),
        weekday: weekdayMap[weekdayPart?.value || ""] ?? date.getDay(),
      };
    } catch {}
  }
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate(), weekday: date.getDay() };
}

function getFeastOnDate(date: Date, year: number): FeastInfo | null {
  for (const feast of LEVITICAL_FEASTS) {
    const feastGreg = hebrewToGregorian(year, feast.hebrewMonth, feast.hebrewDay);
    if (isSameDay(feastGreg, date)) return feast;
  }
  return null;
}

function getFeastOnNextDay(date: Date, year: number): FeastInfo | null {
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);
  return getFeastOnDate(nextDay, year);
}

function formatSunsetLocal(sunset: Date, timezone?: string): string {
  if (timezone) {
    try {
      const fmt = new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
      const parts = fmt.formatToParts(sunset);
      const hourPart = parts.find(p => p.type === "hour")?.value;
      const minutePart = parts.find(p => p.type === "minute")?.value;
      const dayPeriod = parts.find(p => p.type === "dayPeriod")?.value;
      if (hourPart && minutePart && dayPeriod) {
        return `${hourPart}:${minutePart} ${dayPeriod}`;
      }
      const formatted = fmt.format(sunset);
      if (formatted && !formatted.includes("UTC") && !formatted.includes("GMT")) {
        return formatted;
      }
    } catch (e) {
      console.log(`[sundown] formatSunsetLocal Intl fallback for tz=${timezone}:`, e);
    }

    try {
      const utcStr = sunset.toLocaleString("en-US", { timeZone: "UTC" });
      const localStr = sunset.toLocaleString("en-US", { timeZone: timezone });
      const utcMs = new Date(utcStr).getTime();
      const localMs = new Date(localStr).getTime();
      const offsetMs = localMs - utcMs;
      const localDate = new Date(sunset.getTime() + offsetMs);
      const h = localDate.getUTCHours();
      const m = localDate.getUTCMinutes();
      const ampm = h >= 12 ? "PM" : "AM";
      const hour12 = h % 12 || 12;
      return `${hour12}:${String(m).padStart(2, "0")} ${ampm}`;
    } catch (e2) {
      console.log(`[sundown] formatSunsetLocal offset fallback failed for tz=${timezone}:`, e2);
    }
  }

  const h = sunset.getUTCHours();
  const m = sunset.getUTCMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${ampm} UTC`;
}

export async function checkAndSendSundownNotifications() {
  const allSubs = await storage.getAllPushSubscriptions();
  if (allSubs.length === 0) return;

  const uniqueUsers = [...new Set(allSubs.map(s => s.userId))];
  const now = new Date();

  for (const userId of uniqueUsers) {
    let release: (() => Promise<void>) | undefined;
    try {
      release = await acquireAccountLease(userId);
      const locationStr = await storage.getAppSetting(`user_location_${userId}`);
      if (!locationStr) continue;

      const locData = JSON.parse(locationStr);
      const { lat, lng } = locData;
      if (typeof lat !== "number" || typeof lng !== "number") continue;

      const userTz: string | undefined = locData.timezone;
      const localParts = getLocalDateParts(now, userTz);

      const sunset = getSunsetTimeUTC(lat, lng, localParts.year, localParts.month, localParts.day);
      if (!sunset) continue;

      const diffMinutes = (sunset.getTime() - now.getTime()) / (1000 * 60);
      if (diffMinutes < -5 || diffMinutes > 20) continue;

      const sunsetTimeStr = formatSunsetLocal(sunset, userTz);
      console.log(`[sundown] User ${userId}: tz=${userTz || "none"}, sunsetUTC=${sunset.toISOString()}, formatted="${sunsetTimeStr}"`);
      const localTodayKey = `${localParts.year}-${String(localParts.month).padStart(2, "0")}-${String(localParts.day).padStart(2, "0")}`;

      const localToday = new Date(localParts.year, localParts.month - 1, localParts.day);
      const localTomorrow = new Date(localToday);
      localTomorrow.setDate(localTomorrow.getDate() + 1);
      const feastForNotif = getFeastOnDate(localTomorrow, localTomorrow.getFullYear());
      if (feastForNotif) {
        const notifKey = `sundown_feast_${userId}_${localTodayKey}_${feastForNotif.id}`;
        const alreadySent = await storage.getAppSetting(notifKey);
        if (!alreadySent) {
          await sendPushToUser(userId, {
            title: `${feastForNotif.name} Begins at Sundown (${sunsetTimeStr})`,
            body: `${feastForNotif.name} begins tonight at sundown (${sunsetTimeStr}). Prepare your hearts for this appointed time of Yahawah.`,
            url: "/feasts",
            icon: "/icon-192.png",
          });
          await storage.createNotification({
            userId,
            type: "feast_reminder",
            title: `${feastForNotif.name} Begins at Sundown (${sunsetTimeStr})`,
            message: `${feastForNotif.name} begins tonight at sundown (${sunsetTimeStr}). Prepare your hearts for this appointed time of Yahawah.`,
          });
          await storage.setAppSetting(notifKey, "true");
        }
      }

      if (localParts.weekday === 5) {
        const notifKey = `sundown_sabbath_begin_${userId}_${localTodayKey}`;
        const alreadySent = await storage.getAppSetting(notifKey);
        if (!alreadySent) {
          await sendPushToUser(userId, {
            title: `Sabbath Begins at Sundown (${sunsetTimeStr})`,
            body: `The weekly Sabbath begins tonight at sundown (${sunsetTimeStr}). Rest in Yahawah.`,
            url: "/feasts",
            icon: "/icon-192.png",
          });
          await storage.createNotification({
            userId,
            type: "feast_reminder",
            title: `Sabbath Begins at Sundown (${sunsetTimeStr})`,
            message: `The weekly Sabbath begins tonight at sundown (${sunsetTimeStr}). Rest in Yahawah.`,
          });
          await storage.setAppSetting(notifKey, "true");
        }
      }

      if (localParts.weekday === 6) {
        const notifKey = `sundown_sabbath_end_${userId}_${localTodayKey}`;
        const alreadySent = await storage.getAppSetting(notifKey);
        if (!alreadySent) {
          await sendPushToUser(userId, {
            title: `Sabbath Ends at Sundown (${sunsetTimeStr})`,
            body: `The weekly Sabbath ends tonight at sundown (${sunsetTimeStr}). Shalom.`,
            url: "/feasts",
            icon: "/icon-192.png",
          });
          await storage.createNotification({
            userId,
            type: "feast_reminder",
            title: `Sabbath Ends at Sundown (${sunsetTimeStr})`,
            message: `The weekly Sabbath ends tonight at sundown (${sunsetTimeStr}). Shalom.`,
          });
          await storage.setAppSetting(notifKey, "true");
        }
      }
    } catch (err) {
      if (err instanceof AccountDeletionError) continue;
      console.error(`[sundown] Error processing user ${userId}:`, err);
    } finally {
      await release?.();
    }
  }
}

export function startSundownNotificationScheduler() {
  console.log("[sundown] Starting sundown notification scheduler");
  checkAndSendSundownNotifications().catch(err => {
    console.error("[sundown] Initial check error:", err);
  });
  setInterval(() => {
    checkAndSendSundownNotifications().catch(err => {
      console.error("[sundown] Scheduled check error:", err);
    });
  }, 15 * 60 * 1000);
}
