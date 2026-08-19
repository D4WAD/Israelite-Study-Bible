import { useState } from "react";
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
} from "./components";

const rows = [
  { reference: "Job 1:1", script: "אִיּוֹב", translation: "Job", context: "There was a man in the land of Uz, whose name was Job." },
  { reference: "Job 1:8", script: "אִיּוֹב", translation: "Job", context: "Hast thou considered my servant Job?" },
  { reference: "Job 2:3", script: "אִיּוֹב", translation: "Job", context: "Still he holdeth fast his integrity." },
  { reference: "Job 42:17", script: "אִיּוֹב", translation: "Job", context: "So Job died, being old and full of days." },
];

export function DesignSystemPreview() {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  return (
    <StudyShell theme={theme}>
      <UtilityBar>
        <StudyButton
          variant="quiet"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          aria-label="Toggle color theme"
        >
          {theme === "light" ? "Dark mode" : "Light mode"}
        </StudyButton>
      </UtilityBar>

      <main style={{ maxWidth: 1040, margin: "0 auto", padding: "22px 16px 48px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            alignItems: "end",
            marginBottom: 18,
            flexWrap: "wrap",
          }}
        >
          <div>
            <p
              className="ls-muted"
              style={{
                fontFamily: '"DM Mono", monospace',
                fontSize: 10,
                textTransform: "uppercase",
                letterSpacing: ".12em",
              }}
            >
              Strong&apos;s reference / specimen
            </p>
            <h1
              style={{
                fontFamily: "Newsreader, serif",
                fontSize: "clamp(30px, 5vw, 48px)",
                lineHeight: 1.05,
                margin: "6px 0",
              }}
            >
              A compact study desk.
            </h1>
            <p className="ls-muted" style={{ maxWidth: 620, margin: 0 }}>
              A portable visual language for exact headwords, source audit, and occurrence-level reading.
            </p>
          </div>
          <div style={{ width: 210, maxWidth: "100%" }}>
            <StudyInput aria-label="Search Strong's" placeholder="Search Strong's or gloss…" />
          </div>
        </div>

        <div className="ls-panel">
          <SectionBand title="Lexicon · Strong's H347" caption="Hebrew · exact entry" />
          <OriginalWordHero
            strongsNumber="H347"
            word="אִיּוֹב"
            transliteration="’îyôb"
            definition="Job; the patriarch of Uz; a biblical proper name."
            badges={[
              { label: "Hebrew", tone: "source" },
              { label: "Proper masculine noun" },
              { label: "52 occurrences", tone: "verified" },
            ]}
          />
        </div>

        <MetadataGrid
          items={[
            { label: "Pronunciation", value: "/ee-yobe/" },
            { label: "Part of speech", value: "Proper masculine noun" },
            { label: "Root / origin", value: "From אָיַב (H340)" },
            { label: "App occurrence count", value: "52 exact links" },
          ]}
        />

        <section style={{ marginTop: 18 }}>
          <SectionBand title="Source audit" caption="Text and rights remain visible" />
          <div style={{ display: "grid", gap: 10, paddingTop: 10 }}>
            <AuditNotice title="Exact headword occurrence · OCR draft">
              The linked Gesenius scan contains this exact Hebrew headword, but not as a standalone article heading.
              Verify the surrounding scan before citing it as lexicon evidence.
            </AuditNotice>
            <SourcePanel
              title="Gesenius’ Hebrew-Chaldee Lexicon OCR"
              status={
                <span style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "flex-end" }}>
                  <StatusBadge tone="source">Exact occurrence</StatusBadge>
                  <StatusBadge tone="warning">OCR draft</StatusBadge>
                </span>
              }
              edition="Gesenius, 1846 English edition"
              rights="Public-domain scan"
              text="Source status only: no standalone article is claimed for H347."
              sourceHref="https://archive.org/details/hebrewenglishlex00gese/page/n56/mode/1up"
              rightsHref="https://archive.org/details/hebrewenglishlex00gese"
            />
          </div>
        </section>

        <section style={{ marginTop: 18 }}>
          <SectionBand title="Occurrences" caption="Exact Strong's number · 4 of 52 shown" />
          <div style={{ paddingTop: 10 }}>
            <OccurrenceTable rows={rows} />
          </div>
        </section>
      </main>
    </StudyShell>
  );
}