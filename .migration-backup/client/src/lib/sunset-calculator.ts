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

function hourAngleSunrise(lat: number, declination: number, zenith: number = 90.833): number | null {
  const latRad = lat * RAD;
  const declRad = declination * RAD;
  const cosHA =
    (Math.cos(zenith * RAD) / (Math.cos(latRad) * Math.cos(declRad))) -
    Math.tan(latRad) * Math.tan(declRad);

  if (cosHA > 1 || cosHA < -1) return null;
  return Math.acos(cosHA) * DEG;
}

function sunEventUTC(year: number, month: number, day: number, lat: number, lng: number, isSunrise: boolean): number | null {
  const jd = julianDay(year, month, day);
  const T = julianCentury(jd);
  const eqTime = equationOfTime(T);
  const decl = solarDeclination(T);
  const ha = hourAngleSunrise(lat, decl);
  if (ha === null) return null;

  const signedHA = isSunrise ? -ha : ha;
  const solarNoon = (720 - 4 * lng - eqTime) / 1440;
  const eventFraction = solarNoon + (signedHA * 4) / 1440;

  return eventFraction * 24 * 60;
}

export function getSunsetTime(lat: number, lng: number, date: Date): Date | null {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const minutesUTC = sunEventUTC(year, month, day, lat, lng, false);
  if (minutesUTC === null) return null;

  const result = new Date(Date.UTC(year, month - 1, day));
  result.setUTCMinutes(result.getUTCMinutes() + Math.round(minutesUTC));
  return result;
}

export function getSunriseTime(lat: number, lng: number, date: Date): Date | null {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const minutesUTC = sunEventUTC(year, month, day, lat, lng, true);
  if (minutesUTC === null) return null;

  const result = new Date(Date.UTC(year, month - 1, day));
  result.setUTCMinutes(result.getUTCMinutes() + Math.round(minutesUTC));
  return result;
}

export function formatSunsetTime(date: Date, locale: string = "en-US"): string {
  return date.toLocaleTimeString(locale, {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
