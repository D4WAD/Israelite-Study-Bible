import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import colors from '@/constants/colors';
import { usePrefs } from '@/lib/prefs';

/* Same accent math as the website's theme-context applyAccentColor (HSL; lighter in dark mode). */
function hexToHsl(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b); const l = (max + min) / 2; let h = 0, s = 0;
  if (max !== min) {
    const d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}
const hsl = (h: number, s: number, l: number) => `hsl(${h}, ${s}%, ${l}%)`;
export function accentPalette(hex: string, dark: boolean) {
  const { h, s, l } = hexToHsl(hex);
  return dark
    ? { primary: hsl(h, s, Math.min(l + 15, 75)), primaryForeground: hsl(h, 15, 12) }
    : { primary: hsl(h, s, Math.min(l, 50)), primaryForeground: hsl(h, 33, 96) };
}

/** Returns the ISB palette for the user's chosen theme (system / light / dark) and optional custom accent. */
export function useColors() {
  const scheme = useColorScheme();
  const { theme, accentColor } = usePrefs();
  const isDark = theme === 'dark' || (theme === 'system' && scheme === 'dark');
  return useMemo(() => {
    const base = isDark ? colors.dark : colors.light;
    const acc = accentColor ? accentPalette(accentColor, isDark) : null;
    return { ...base, ...(acc ? { primary: acc.primary, tint: acc.primary, primaryForeground: acc.primaryForeground } : {}), radius: colors.radius, isDark };
  }, [isDark, accentColor]);
}
