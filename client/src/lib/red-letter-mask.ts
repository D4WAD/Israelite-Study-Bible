const INTRO_PATTERN =
  /^(.*?\b(?:saith|said|saying|spake|cried|crying|answered|answering|replied|asked|exclaimed|called|preached|prayed|taught|commanded|rebuked|charged|declared)\b[^,.;!?]{0,60}?,\s+)/i;

const NARRATION_RESTART =
  /([.!?])\s+(?=(?:And|But|Then|Now|For|So|Therefore)\s+(?:he|she|they|the\s+\w+|his\s+disciples|Yahawashi|Jesus|Peter|John|James|Thomas|Philip|Andrew|Pharisees?|scribes?|chief\s+priests?|people|multitude|disciples?)\s+(?:said|saith|saying|answered|answering|spake|asked|replied|cried))/i;

const SECOND_INTRO =
  /\b(?:said|saith|saying|spake|answered|answering|replied|asked|exclaimed)\b[^,.;!?]{0,60}?,\s+/i;

function computeSpeechSpans(text: string): Array<[number, number]> {
  const spans: Array<[number, number]> = [];
  let cursor = 0;

  while (cursor < text.length) {
    const remaining = text.slice(cursor);
    const intro = cursor === 0 ? remaining.match(INTRO_PATTERN) : remaining.match(SECOND_INTRO);
    if (!intro || intro.index === undefined) {
      if (cursor === 0) spans.push([0, text.length]);
      break;
    }
    const speechStart = cursor + intro.index + intro[0].length;
    const restartMatch = text.slice(speechStart).match(NARRATION_RESTART);
    if (restartMatch && restartMatch.index !== undefined) {
      const speechEnd = speechStart + restartMatch.index + 1;
      spans.push([speechStart, speechEnd]);
      cursor = speechEnd;
    } else {
      spans.push([speechStart, text.length]);
      break;
    }
  }

  return spans;
}

export function getRedLetterMask(verseText: string): boolean[] {
  const words = verseText.split(" ");
  const spans = computeSpeechSpans(verseText);
  const mask: boolean[] = [];
  let pos = 0;
  for (const w of words) {
    const wordStart = pos;
    const wordEnd = pos + w.length;
    const isRed = spans.some(([s, e]) => wordStart >= s && wordEnd <= e + 1);
    mask.push(isRed);
    pos = wordEnd + 1;
  }
  return mask;
}
