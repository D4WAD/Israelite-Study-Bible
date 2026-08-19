import { useMemo, useState, type FormEvent } from "react";
import "./StrongsWorkspace.css";
import {
  AuditNotice,
  MetadataGrid,
  OccurrenceTable,
  OriginalWordHero,
  SectionBand,
  SourcePanel,
  StatusBadge,
  StudyButton,
  StudyInput,
  StudyShell,
  UtilityBar,
} from "@workspace/lexicon-study-system/components";

const entry = {
  strongsNumber: "H347",
  word: "אִיּוֹב",
  transliteration: "ʾIyyôb",
  definition: "Iyowb; from H340; persecuted; Ijob, the patriarch",
  pronunciation: "/ee-yobe/",
  partOfSpeech: "Proper masculine noun",
  root: "From H340 · אָיַב — to be an enemy",
};

const verses = [
  ["Job 1:1", "There was a man in the land of Uz, whose name was Job; and that man was perfect and upright…"],
  ["Job 1:8", "And the LORD said unto Satan, Hast thou considered my servant Job, that there is none like him…"],
  ["Job 2:3", "And the LORD said unto Satan, Hast thou considered my servant Job, that there is none like him in the earth…"],
  ["Job 3:1", "After this opened Job his mouth, and cursed his day."],
  ["Job 9:1", "Then Job answered and said…"],
  ["Job 19:25", "For I know that my redeemer liveth, and that he shall stand at the latter day upon the earth."],
  ["Job 38:1", "Then the LORD answered Job out of the whirlwind, and said…"],
  ["Job 40:6", "Then answered the LORD unto Job out of the whirlwind, and said…"],
  ["Job 42:7", "…my servant Job hath spoken of me the thing that is right, unlike you."],
  ["Job 42:10", "And the LORD turned the captivity of Job, when he prayed for his friends…"],
  ["Ezek 14:14", "Though these three men, Noah, Daniel, and Job, were in it, they should deliver but their own souls…"],
  ["Ezek 14:20", "Though Noah, Daniel, and Job, were in it, as I live, saith the Lord GOD…"],
].map(([reference, context]) => ({ reference, script: "אִיּוֹב", translation: "Job", context }));

export function StrongsWorkspace() {
  const [query, setQuery] = useState("H347");
  const [committed, setCommitted] = useState("H347");
  const [showAll, setShowAll] = useState(false);
  const [sourceOpen, setSourceOpen] = useState(true);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const visibleRows = useMemo(() => (showAll ? verses : verses.slice(0, 6)), [showAll]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (query.trim()) setCommitted(query.trim().toUpperCase());
  }

  return (
    <StudyShell theme={theme} className="strongs-reference-console">
      <UtilityBar>
        <StudyButton variant="quiet" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
          {theme === "light" ? "Dark desk" : "Light desk"}
        </StudyButton>
      </UtilityBar>

      <main className="strongs-main">
        <header className="strongs-heading">
          <div>
            <div className="strongs-kicker">Original-language reference / 01</div>
            <h1>Strong&apos;s workspace</h1>
            <p>Trace an exact number from headword to source to every linked occurrence.</p>
          </div>
          <div className="strongs-mode" aria-label="Workspace status">
            <span>Mode</span><strong>Audit</strong>
            <span>Corpus</span><strong>Hebrew / Greek</strong>
          </div>
        </header>

        <form className="strongs-search" onSubmit={submit}>
          <label htmlFor="strongs-query">Lookup</label>
          <div className="strongs-search__controls">
            <StudyInput
              id="strongs-query"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="H347 or an English gloss"
              aria-describedby="lookup-help"
            />
            <StudyButton variant="primary" type="submit">Search entry</StudyButton>
          </div>
          <span id="lookup-help">Number lookup is exact. Word lookup returns a separate result set.</span>
        </form>

        <div className="strongs-rule">
          <span>Showing <b>{committed || "—"}</b></span>
          <span>12 representative rows / 52 app occurrences</span>
        </div>

        <section className="strongs-panel" id="overview" aria-labelledby="overview-title">
          <SectionBand title="Overview" caption="Meaning, form, and origin" />
          <div className="strongs-panel__body">
            <OriginalWordHero
              strongsNumber={entry.strongsNumber}
              word={entry.word}
              transliteration={entry.transliteration}
              definition={entry.definition}
              badges={[
                { label: "Hebrew", tone: "source" },
                { label: entry.partOfSpeech },
                { label: "52 occurrences", tone: "verified" },
              ]}
            />
            <MetadataGrid
              items={[
                { label: "Transliteration", value: entry.transliteration },
                { label: "Pronunciation", value: entry.pronunciation },
                { label: "Part of speech", value: entry.partOfSpeech },
                { label: "Root / origin", value: entry.root },
                { label: "App occurrences", value: "52 exact links" },
                { label: "Definition source", value: "Strong's Exhaustive Concordance" },
                { label: "Source edition", value: "1890 · public domain" },
                { label: "Mapping rule", value: "Exact Strong's number only" },
              ]}
            />
            <div className="strongs-meaning">
              <div>
                <span className="strongs-label">KJV gloss</span>
                <strong>Job</strong>
              </div>
              <div>
                <span className="strongs-label">Reader note</span>
                <p>Proper name; the app occurrence count reflects linked H347 mappings, not inferred English matches.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="strongs-panel" id="sources" aria-labelledby="sources-title">
          <SectionBand title="Lexicon sources" caption="Provenance first · transcription second" />
          <div className="strongs-panel__body">
            <div className="source-toggle">
              <div>
                <span className="strongs-label">Scholarly reference record</span>
                <h2 id="sources-title">Gesenius&apos; Hebrew-Chaldee Lexicon to the Old Testament</h2>
              </div>
              <StudyButton variant="quiet" onClick={() => setSourceOpen(!sourceOpen)} aria-expanded={sourceOpen}>
                {sourceOpen ? "Collapse record" : "Open record"}
              </StudyButton>
            </div>
            {sourceOpen && (
              <>
                <div className="strongs-source-meta">
                  <div><span>Match status</span><strong>Exact headword occurrence / OCR draft</strong></div>
                  <div><span>Edition</span><strong>1857 · trans. Samuel P. Tregelles</strong></div>
                  <div><span>Rights / license</span><strong>Public Domain</strong></div>
                  <div><span>Record scope</span><strong>H347 headword occurrence</strong></div>
                </div>
                <div className="strongs-links">
                  <a href="https://archive.org/details/hebrewchaldeelex00geseuoft/page/33" target="_blank" rel="noreferrer">Verify on scanned page ↗</a>
                  <a href="https://archive.org/about/terms.php" target="_blank" rel="noreferrer">Rights information ↗</a>
                  <a href="https://archive.org/details/hebrewchaldeelex00geseuoft" target="_blank" rel="noreferrer">Source volume ↗</a>
                </div>
                <AuditNotice title="No standalone article is claimed">
                  OCR draft: machine-read from a scanned page. The exact Hebrew headword is present as an occurrence; verify the linked scan before citing it as a standalone Gesenius article.
                </AuditNotice>
                <SourcePanel
                  title="OCR draft disclosure"
                  status={<StatusBadge tone="warning">Not a verified transcription</StatusBadge>}
                  edition="1857 (tr. Samuel P. Tregelles)"
                  rights="Public Domain"
                  text="אִיּוֹב m. (from the root אָיַב No. II, i.q. אָיֵב to be hostile, to persecute) persecuted one; hence Job, a patriarch remarkable for his piety and his patient endurance of affliction. Job i. 1 sqq.; Ezek. xiv. 14, 20. Sept. Ἰώβ. Vulg. Job."
                  sourceHref="https://archive.org/details/hebrewchaldeelex00geseuoft/page/33"
                  rightsHref="https://archive.org/about/terms.php"
                />
              </>
            )}
          </div>
        </section>

        <section className="strongs-panel" id="occurrences" aria-labelledby="occurrences-title">
          <SectionBand
            title="Occurrences"
            caption={`Exact H347 mappings · ${visibleRows.length} of 52 shown`}
          />
          <div className="strongs-panel__body">
            <div className="occurrence-head">
              <div><h2 id="occurrences-title">Where H347 is mapped</h2><p>Every row preserves the original headword and its contextual translation.</p></div>
              <StatusBadge tone="verified">52 app occurrences</StatusBadge>
            </div>
            <OccurrenceTable rows={visibleRows} />
            <div className="occurrence-actions">
              <StudyButton variant="quiet" onClick={() => setShowAll(!showAll)}>{showAll ? "Show first six" : "Show all 12 representatives"}</StudyButton>
              <span>Full concordance count: <b>52</b></span>
            </div>
          </div>
        </section>
      </main>
    </StudyShell>
  );
}
