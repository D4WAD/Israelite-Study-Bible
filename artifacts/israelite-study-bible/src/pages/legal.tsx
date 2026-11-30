import { useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowUpRight, BookOpen, Scale } from "lucide-react";
import {
  legalContact,
  legalDocuments,
  legalOperator,
  legalUpdated,
} from "@/lib/legal-content";

const legalStyles = `
  .legal-page {
    --legal-ink: hsl(var(--foreground));
    --legal-muted: hsl(var(--muted-foreground));
    --legal-paper: hsl(var(--card));
    --legal-line: hsl(var(--border));
    --legal-accent: hsl(var(--primary));
    font-family: var(--font-sans);
    background-image: radial-gradient(ellipse at 50% 0%, hsl(var(--primary) / 0.055), transparent 38rem);
  }
  .legal-page * { box-sizing: border-box; }
  .legal-page a { color: inherit; }
  .legal-header { border-bottom: 1px solid hsl(var(--border) / .7); background: hsl(var(--background) / .88); }
  .legal-header-inner, .legal-footer-inner {
    width: min(100% - 2.5rem, 76rem); margin-inline: auto; min-height: 4.7rem;
    display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  }
  .legal-brand { display: inline-flex; align-items: center; gap: .7rem; text-decoration: none; }
  .legal-brand-mark {
    width: 2.35rem; height: 2.35rem; display: grid; place-items: center; border-radius: .75rem;
    color: hsl(var(--primary-foreground)); background: hsl(var(--primary));
  }
  .legal-brand-name { display: block; font-family: var(--font-serif); font-weight: 700; font-size: .98rem; letter-spacing: -.025em; }
  .legal-brand-caption { display: block; margin-top: .08rem; color: var(--legal-muted); font-size: .67rem; letter-spacing: .045em; }
  .legal-back-link, .legal-footer-home {
    display: inline-flex; align-items: center; gap: .45rem; color: var(--legal-muted) !important;
    font-size: .8rem; text-decoration: none; transition: color .18s ease;
  }
  .legal-back-link:hover, .legal-footer-home:hover { color: var(--legal-ink) !important; }
  .legal-page a:focus-visible { outline: 2px solid var(--legal-accent); outline-offset: 3px; border-radius: 3px; }
  .legal-main { width: min(100% - 2.5rem, 76rem); margin-inline: auto; padding: clamp(3.25rem, 7vw, 6.25rem) 0 5.5rem; }
  .legal-intro { max-width: 48rem; margin: 0 auto 2rem; }
  .legal-eyebrow {
    display: flex; align-items: center; gap: .5rem; color: var(--legal-accent);
    font-size: .68rem; font-weight: 700; letter-spacing: .16em;
  }
  .legal-intro h1 {
    margin: 1rem 0 .65rem; color: var(--legal-ink); font-family: var(--font-serif);
    font-size: clamp(2.6rem, 6vw, 4.4rem); line-height: 1.02; font-weight: 500; letter-spacing: -.055em;
  }
  .legal-description { max-width: 39rem; margin: 0; color: var(--legal-muted); font-size: clamp(1rem, 1.6vw, 1.15rem); line-height: 1.7; }
  .legal-date { margin: 1.15rem 0 0; color: var(--legal-muted); font-size: .78rem; letter-spacing: .01em; }
  .legal-date time { color: var(--legal-ink); font-weight: 600; }
  .legal-notice {
    max-width: 48rem; margin: 0 auto 3rem; padding: 1rem 1.15rem; display: flex; gap: .8rem; align-items: flex-start;
    border: 1px solid hsl(35 67% 62% / .5); border-radius: .6rem;
    color: hsl(28 46% 31%); background: hsl(39 80% 91% / .48); font-size: .87rem; line-height: 1.6;
  }
  .dark .legal-notice { color: hsl(39 68% 82%); background: hsl(32 40% 22% / .42); border-color: hsl(35 52% 48% / .55); }
  .legal-notice-mark {
    flex: 0 0 1.15rem; height: 1.15rem; display: grid; place-items: center; margin-top: .13rem;
    border: 1px solid currentColor; border-radius: 50%; font-family: var(--font-serif); font-size: .74rem; font-weight: 700;
  }
  .legal-notice p { margin: 0; }
  .legal-layout { display: grid; grid-template-columns: minmax(12.5rem, 15.5rem) minmax(0, 48rem); gap: clamp(2.25rem, 6vw, 6.5rem); justify-content: center; align-items: start; }
  .legal-toc { position: sticky; top: 1.5rem; max-height: calc(100dvh - 3rem); overflow-y: auto; padding: 1.1rem 1rem 1.2rem 1.2rem; border-left: 1px solid var(--legal-line); }
  .legal-toc-heading { margin: 0 0 .8rem; color: var(--legal-ink); font-size: .72rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
  .legal-toc ol { margin: 0; padding: 0; list-style: none; display: grid; gap: .42rem; }
  .legal-toc a { color: var(--legal-muted); display: block; text-decoration: none; font-size: .78rem; line-height: 1.45; transition: color .16s ease; }
  .legal-toc a:hover { color: var(--legal-accent); }
  .legal-article { min-width: 0; }
  .legal-section { padding: 0 0 2.2rem; margin: 0 0 2.1rem; border-bottom: 1px solid hsl(var(--border) / .72); scroll-margin-top: 1.75rem; }
  .legal-section h2, .legal-contact h2 {
    margin: 0 0 1rem; color: var(--legal-ink); font-family: var(--font-serif);
    font-weight: 600; letter-spacing: -.025em; font-size: clamp(1.25rem, 2.2vw, 1.55rem); line-height: 1.3;
  }
  .legal-prose { color: hsl(var(--foreground) / .88); font-size: .95rem; line-height: 1.82; overflow-wrap: anywhere; }
  .legal-prose p { margin: 0 0 1rem; }
  .legal-prose p:last-child { margin-bottom: 0; }
  .legal-prose ul { margin: .1rem 0 0; padding-left: 1.35rem; display: grid; gap: .72rem; }
  .legal-prose li { padding-left: .2rem; }
  .legal-prose li::marker { color: var(--legal-accent); }
  .legal-inline-link, .legal-contact a { color: var(--legal-accent) !important; text-decoration: underline; text-decoration-color: hsl(var(--primary) / .4); text-underline-offset: 3px; }
  .legal-contact { margin-top: 2.7rem; padding: 1.5rem 1.6rem; border: 1px solid var(--legal-line); border-radius: .7rem; background: hsl(var(--card) / .72); }
  .legal-contact-kicker { margin: 0 0 .45rem; color: var(--legal-accent); font-size: .67rem; font-weight: 700; letter-spacing: .13em; text-transform: uppercase; }
  .legal-contact h2 { margin-bottom: .5rem; }
  .legal-contact p:last-child { margin: 0; color: var(--legal-muted); font-size: .86rem; line-height: 1.7; }
  .legal-footer { border-top: 1px solid hsl(var(--border) / .7); background: hsl(var(--card) / .45); }
  .legal-footer-inner { min-height: 4.5rem; }
  .legal-footer nav { display: flex; align-items: center; gap: 1.35rem; }
  .legal-footer nav a { display: inline-flex; align-items: center; gap: .25rem; color: var(--legal-muted); font-size: .76rem; text-decoration: none; }
  .legal-footer nav a:hover { color: var(--legal-ink); }
  @media (max-width: 760px) {
    .legal-header-inner, .legal-footer-inner, .legal-main { width: min(100% - 2rem, 48rem); }
    .legal-main { padding-top: 3.1rem; }
    .legal-layout { grid-template-columns: minmax(0, 1fr); gap: 2.2rem; }
    .legal-toc { position: static; max-height: none; padding: 1rem; border: 1px solid var(--legal-line); border-radius: .65rem; background: hsl(var(--card) / .58); }
    .legal-toc ol { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 1rem; }
    .legal-toc a { font-size: .74rem; }
    .legal-notice { margin-bottom: 2rem; }
  }
  @media (max-width: 460px) {
    .legal-header-inner { min-height: 4.2rem; }
    .legal-brand-caption { display: none; }
    .legal-brand-name { font-size: .85rem; }
    .legal-back-link { font-size: .72rem; }
    .legal-toc ol { grid-template-columns: 1fr; }
    .legal-footer-inner { align-items: flex-start; flex-direction: column; justify-content: center; padding: 1.1rem 0; gap: .75rem; }
    .legal-footer nav { flex-wrap: wrap; gap: .8rem 1.2rem; }
    .legal-prose { font-size: .91rem; }
  }
  @media (prefers-reduced-motion: reduce) {
    .legal-page *, .legal-page *::before, .legal-page *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; }
  }
`;

type LegalPageProps = {
  documentId: "privacy" | "terms";
};

function ParagraphWithContact({ text }: { text: string }) {
  const parts = text.split(legalContact);

  return (
    <p>
      {parts.map((part, index) => (
        <span key={`${index}-${part}`}>
          {part}
          {index < parts.length - 1 && (
            <a className="legal-inline-link" href={`mailto:${legalContact}`}>
              {legalContact}
            </a>
          )}
        </span>
      ))}
    </p>
  );
}

export default function LegalPage({ documentId }: LegalPageProps) {
  const document = legalDocuments[documentId];
  const otherDocumentId = documentId === "privacy" ? "terms" : "privacy";
  const otherDocument = legalDocuments[otherDocumentId];
  const otherPath = `/${otherDocumentId}`;

  useEffect(() => {
    const previousTitle = window.document.title;
    window.document.title = `${document.title} | Israelite Study Bible`;
    const anchor = window.location.hash.slice(1);
    if (anchor) window.document.getElementById(anchor)?.scrollIntoView();
    else window.scrollTo(0, 0);

    return () => {
      window.document.title = previousTitle;
    };
  }, [document.title]);

  return (
    <div className="legal-page min-h-[100dvh] bg-background text-foreground">
      <style>{legalStyles}</style>
      <header className="legal-header">
        <div className="legal-header-inner">
          <Link href="/" className="legal-brand" aria-label="Israelite Study Bible home">
            <span className="legal-brand-mark" aria-hidden="true">
              <BookOpen size={20} strokeWidth={1.8} />
            </span>
            <span>
              <span className="legal-brand-name">Israelite Study Bible</span>
              <span className="legal-brand-caption">A library for deeper study</span>
            </span>
          </Link>
          <Link href="/" className="legal-back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </header>

      <main className="legal-main">
        <div className="legal-intro">
          <div className="legal-eyebrow">
            <Scale size={14} strokeWidth={1.8} aria-hidden="true" />
            <span>ISB · PUBLIC DOCUMENT</span>
          </div>
          <h1>{document.title}</h1>
          <p className="legal-description">{document.description}</p>
          <p className="legal-date">
            Effective / last updated <time dateTime="2026-11-30">{legalUpdated}</time>
          </p>
        </div>

        <aside className="legal-notice" aria-label="Legal information notice">
          <span className="legal-notice-mark" aria-hidden="true">i</span>
          <p>
            This is an informational template and is not legal advice. Have an
            attorney review it for your circumstances before relying on it.
          </p>
        </aside>

        <div className="legal-layout">
          <nav className="legal-toc" aria-label={`${document.title} table of contents`}>
            <p className="legal-toc-heading">On this page</p>
            <ol>
              {document.sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>{section.title}</a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="legal-article" aria-label={document.title}>
            {document.sections.map((section) => (
              <section
                className="legal-section"
                id={section.id}
                key={section.id}
                aria-labelledby={`${section.id}-heading`}
              >
                <h2 id={`${section.id}-heading`}>{section.title}</h2>
                <div className="legal-prose">
                  {section.paragraphs.map((paragraph, index) => (
                    <ParagraphWithContact
                      key={`${section.id}-paragraph-${index}`}
                      text={paragraph}
                    />
                  ))}
                  {section.bullets && (
                    <ul>
                      {section.bullets.map((bullet, index) => (
                        <li key={`${section.id}-bullet-${index}`}>
                          <ParagraphWithContact text={bullet} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}

            <section className="legal-contact" aria-labelledby="legal-contact-heading">
              <p className="legal-contact-kicker">Questions or requests</p>
              <h2 id="legal-contact-heading">Contact the operator</h2>
              <p>
                {legalOperator} · Israelite Study Bible
                <br />
                <a href={`mailto:${legalContact}`}>{legalContact}</a>
              </p>
            </section>
          </article>
        </div>
      </main>

      <footer className="legal-footer">
        <div className="legal-footer-inner">
          <Link href="/" className="legal-footer-home">
            <ArrowLeft size={14} aria-hidden="true" />
            Return to Israelite Study Bible
          </Link>
          <nav aria-label="Legal and contact links">
            <Link href={otherPath}>
              {otherDocument.title}
              <ArrowUpRight size={13} aria-hidden="true" />
            </Link>
            <a href={`mailto:${legalContact}`}>Contact</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
