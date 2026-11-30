/**
 * Israelite Study Bible palette — converted 1:1 from the website's
 * artifacts/israelite-study-bible/src/index.css HSL tokens.
 * Light = "Sepia light mode (comfortable reading)", Dark = "Deep dark mode".
 */
const light = {
  text: '#4D3D33',
  tint: '#9B6B4B',
  background: '#F8F6F1', // 40 33% 96%
  foreground: '#4D3D33', // 24 20% 25%
  card: '#FCFAF8', // 40 33% 98%
  cardForeground: '#4D3D33',
  primary: '#9B6B4B', // 24 35% 45%
  primaryForeground: '#F8F6F1',
  secondary: '#ECE7DF', // 35 25% 90%
  secondaryForeground: '#4D3D33',
  muted: '#EBE6E0', // 35 20% 90%
  mutedForeground: '#846F62', // 24 15% 45%
  accent: '#ECE7DF',
  accentForeground: '#4D3D33',
  destructive: '#EF4444', // 0 84% 60%
  destructiveForeground: '#F8F6F1',
  border: '#E0DAD1', // 35 20% 85%
  input: '#E0DAD1',
  sidebar: '#F5F1EB', // 40 33% 94%
  shadow: 'rgba(36,28,24,0.10)',
  overlay: 'rgba(36,28,24,0.45)',
  hebrewInk: '#B45309',
  greekInk: '#1D4ED8',
  redLetter: '#A33A2C',
  hlYellow: 'rgba(254,240,138,0.5)',
  hlGreen: 'rgba(187,247,208,0.5)',
  hlBlue: 'rgba(191,219,254,0.5)',
  hlPink: 'rgba(251,207,232,0.5)',
  hlOrange: 'rgba(254,215,170,0.5)',
  hlPurple: 'rgba(233,213,255,0.5)',
};

const dark: typeof light = {
  text: '#E0DBD1',
  tint: '#B48C64',
  background: '#231E1A', // 24 15% 12%
  foreground: '#E0DBD1', // 40 20% 85%
  card: '#29231E', // 24 15% 14%
  cardForeground: '#E0DBD1',
  primary: '#B48C64', // 30 35% 55%
  primaryForeground: '#231E1A',
  secondary: '#3B312B', // 24 15% 20%
  secondaryForeground: '#E0DBD1',
  muted: '#3B312B',
  mutedForeground: '#B3AA98', // 40 15% 65%
  accent: '#3B312B',
  accentForeground: '#E0DBD1',
  destructive: '#7C1D1D', // 0 62% 30%
  destructiveForeground: '#E0DBD1',
  border: '#413630', // 24 15% 22%
  input: '#413630',
  sidebar: '#1D1916', // 24 15% 10%
  shadow: 'rgba(0,0,0,0.35)',
  overlay: 'rgba(0,0,0,0.6)',
  hebrewInk: '#FBBF24',
  greekInk: '#60A5FA',
  redLetter: '#E0876F',
  hlYellow: 'rgba(250,204,21,0.2)',
  hlGreen: 'rgba(74,222,128,0.2)',
  hlBlue: 'rgba(96,165,250,0.2)',
  hlPink: 'rgba(244,114,182,0.2)',
  hlOrange: 'rgba(251,146,60,0.2)',
  hlPurple: 'rgba(192,132,252,0.2)',
};

const colors = { light, dark, radius: 9 };
export type Palette = typeof light;
export const fonts = {
  sans: 'DMSans_400Regular',
  sansMedium: 'DMSans_500Medium',
  sansSemi: 'DMSans_600SemiBold',
  sansBold: 'DMSans_700Bold',
  serif: 'Lora_400Regular',
  serifMedium: 'Lora_500Medium',
  serifSemi: 'Lora_600SemiBold',
  serifItalic: 'Lora_400Regular_Italic',
};
export default colors;
