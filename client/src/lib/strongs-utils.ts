export interface ParsedDefinition {
  gloss: string;
  kjv: string | null;
  derivation: string | null;
}

export function parseDefinition(definition: string): ParsedDefinition {
  const kjvMatch = definition.match(/KJV:\s*([^\n]+)/);
  const derivMatch = definition.match(/Derivation:\s*([\s\S]+?)(?:\n[A-Z]|$)/);
  const kjvStart = definition.indexOf("\nKJV:");
  const gloss = (kjvStart >= 0 ? definition.slice(0, kjvStart) : definition)
    .replace(/Derivation:[\s\S]*/i, "")
    .trim();

  return {
    gloss,
    kjv: kjvMatch ? kjvMatch[1].trim() : null,
    derivation: derivMatch ? derivMatch[1].trim() : null,
  };
}
