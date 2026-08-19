import assert from "node:assert/strict";
import test from "node:test";
import {
  getGeseniusReference,
  getHatchRedpathReference,
  parseThayerMarkdown,
} from "./scholarly-references";

test("Thayer markdown is keyed by exact Greek Strong's number", () => {
  const parsed = parseThayerMarkdown(`
### ἀγάπη — agápē
\`Strong's G26\`

Love, good will, and benevolence.

---

### ἀγαπάω — agapáō
\`Strong's G25\`

To love or welcome.

---
`);

  assert.equal(parsed.size, 2);
  assert.equal(parsed.get("G26")?.headword, "ἀγάπη — agápē");
  assert.equal(parsed.get("G26")?.content, "Love, good will, and benevolence.");
  assert.equal(parsed.has("H26"), false);
});

test("Thayer parser preserves a final entry without a trailing separator", () => {
  const parsed = parseThayerMarkdown(`
### ζ — zēta
\`Strong's G9998\`

The final entry contains the letter z and must remain complete.
`);
  assert.equal(
    parsed.get("G9998")?.content,
    "The final entry contains the letter z and must remain complete.",
  );
});

test("Gesenius OCR selection favors the exact headword heading and returns its scan page", async () => {
  const originalFetch = global.fetch;
  global.fetch = async (input) => {
    const url = String(input);
    if (url.includes("/metadata/hebrewenglishlex00gese")) {
      return new Response(JSON.stringify({
        d1: "ia.example.test",
        dir: "/items/hebrewenglishlex00gese",
      }), { status: 200 });
    }
    assert.match(url, /q=%D7%99%D7%94%D7%95%D7%94/);
    return new Response(JSON.stringify({
      matches: [
        {
          text: "A friend is called beloved of <IA_FTS_MATCH>יְהוָה</IA_FTS_MATCH>. This is a long cross-reference paragraph that must not outrank an exact dictionary heading merely because it contains the same Hebrew word.",
          par: [{ page: 395 }],
        },
        {
          text: "* <IA_FTS_MATCH>יְהוָה</IA_FTS_MATCH> Jehovah, proper name of the supreme Deity among the Hebrews.",
          par: [{ page: 400 }],
        },
      ],
    }), { status: 200, headers: { "content-type": "application/json" } });
  };

  try {
    const result = await getGeseniusReference("H3068", "יְהֹוָה");
    assert.equal(result.status, "available");
    assert.equal(result.pageIndex, 400);
    assert.match(result.content || "", /proper name of the supreme Deity/);
    assert.equal(
      result.pageUrl,
      "https://archive.org/details/hebrewenglishlex00gese/page/n400/mode/1up",
    );
    assert.equal(result.verification, "ocr-draft");
    assert.equal(result.matchKind, "verified-scan-page");
  } finally {
    global.fetch = originalFetch;
  }
});

test("Gesenius returns an exact derivative occurrence when no standalone heading exists", async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => new Response(JSON.stringify({
    matches: [
      {
        text: "Here too may be referred Job 34, 36 <IA_FTS_MATCH>איוב</IA_FTS_MATCH>, let Job be tried.",
        par: [{ page: 18 }],
      },
      {
        text: "Deriv. <IA_FTS_MATCH>איוב</IA_FTS_MATCH>, and",
        par: [{ page: 56 }],
      },
      {
        text: "Job 31, 40 <IA_FTS_MATCH>איוב</IA_FTS_MATCH> and another citation.",
        par: [{ page: 1156 }],
      },
    ],
  }), { status: 200, headers: { "content-type": "application/json" } });

  try {
    const result = await getGeseniusReference("H347", "אִיּוֹב");
    assert.equal(result.status, "available");
    assert.equal(result.pageIndex, 56);
    assert.equal(result.matchKind, "headword-occurrence");
    assert.match(result.content || "", /Deriv\. איוב/);
    assert.match(result.warning || "", /derivative or cross-reference/);
  } finally {
    global.fetch = originalFetch;
  }
});

test("Hatch–Redpath uses the exact Greek headword and stays labeled as an OCR concordance", async () => {
  const originalFetch = global.fetch;
  let requestedUrl = "";
  global.fetch = async (input) => {
    const url = String(input);
    if (url.includes("/metadata/HatchRedpath1")) {
      return new Response(JSON.stringify({
        d1: "ia.example.test",
        dir: "/items/HatchRedpath1",
      }), { status: 200 });
    }
    requestedUrl = url;
    return new Response(JSON.stringify({
      matches: [{
        text: "ἀγαπᾶν — <IA_FTS_MATCH>ἀγάπη</IA_FTS_MATCH>. Ca. 2. 4.",
        par: [{ page: 20 }],
      }],
    }), { status: 200, headers: { "content-type": "application/json" } });
  };

  try {
    const result = await getHatchRedpathReference("G26", "ἀγάπη");
    assert.match(requestedUrl, /q=%CE%B1%CE%B3%CE%B1%CF%80%CE%B7/);
    assert.equal(result.status, "available");
    assert.equal(result.sourceId, "hatch-redpath");
    assert.equal(result.pageIndex, 20);
    assert.match(result.warning || "", /LXX occurrence record, not a dictionary definition/);
  } finally {
    global.fetch = originalFetch;
  }
});

test("Hatch–Redpath declines a search result when the indexed token is not the exact headword", async () => {
  const originalFetch = global.fetch;
  global.fetch = async (input) => {
    const url = String(input);
    if (url.includes("/metadata/HatchRedpath2")) {
      return new Response(JSON.stringify({
        d1: "ia.example.test",
        dir: "/items/HatchRedpath2",
      }), { status: 200 });
    }
    return new Response(JSON.stringify({
      matches: [{
        text: "<IA_FTS_MATCH>πάντες</IA_FTS_MATCH> is an inflected form, not the requested headword.",
        par: [{ page: 700 }],
      }],
    }), { status: 200 });
  };

  try {
    const result = await getHatchRedpathReference("G3956", "πᾶς");
    assert.equal(result.status, "source_only");
    assert.equal(result.content, null);
  } finally {
    global.fetch = originalFetch;
  }
});