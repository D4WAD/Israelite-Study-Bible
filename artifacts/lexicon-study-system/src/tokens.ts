export const lexiconTokens = {
  colors: {
    paper: "hsl(42 35% 95%)",
    surface: "hsl(43 30% 98%)",
    ink: "hsl(220 25% 17%)",
    navy: "hsl(216 44% 27%)",
    copper: "hsl(21 58% 43%)",
    olive: "hsl(78 24% 35%)",
    warning: "hsl(35 79% 36%)",
  },
  fonts: { body: '"Libre Franklin", sans-serif', display: '"Newsreader", serif', mono: '"DM Mono", monospace' },
  density: { bandPadding: "9px 13px", controlHeight: "36px", radius: "3px" },
} as const;

export type LexiconTokens = typeof lexiconTokens;