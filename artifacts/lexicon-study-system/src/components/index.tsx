import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import "../index.css";

type Tone = "neutral" | "verified" | "warning" | "source";
export function StudyShell({ children, theme = "light", className = "", ...props }: { children: ReactNode; theme?: "light" | "dark"; className?: string } & HTMLAttributes<HTMLDivElement>) {
  return <div className={`lexicon-study ls-shell ${className}`} data-theme={theme} {...props}>{children}</div>;
}
export function UtilityBar({ title = "Israelite Study Bible", children, ...props }: { title?: string; children?: ReactNode } & HTMLAttributes<HTMLElement>) {
  return <header className="ls-utility" {...props}><div className="ls-utility__mark"><span className="ls-utility__sigil" aria-hidden="true">א</span><span>{title}</span></div><span className="ls-utility__meta">reference console / source-aware</span>{children}</header>;
}
export function SectionBand({ title, caption, children, ...props }: { title: string; caption?: string; children?: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  return <div className="ls-band" {...props}><h2 className="ls-band__title">{title}</h2>{caption && <span className="ls-band__caption">{caption}</span>}{children}</div>;
}
export function MetadataGrid({ items, ...props }: { items: Array<{ label: string; value: ReactNode }> } & HTMLAttributes<HTMLDListElement>) {
  return <dl className="ls-metadata" {...props}>{items.map((item) => <div className="ls-metadata__cell" key={item.label}><dt className="ls-metadata__label">{item.label}</dt><dd className="ls-metadata__value">{item.value}</dd></div>)}</dl>;
}
export function OriginalWordHero({ strongsNumber, word, transliteration, definition, badges = [], children, ...props }: { strongsNumber: string; word: string; transliteration?: string; definition: string; badges?: Array<{ label: string; tone?: Tone }>; children?: ReactNode } & HTMLAttributes<HTMLElement>) {
  return <article className="ls-hero" {...props}><div className="ls-hero__top"><span>Original language entry</span><strong>{strongsNumber}</strong></div><div className="ls-hero__body"><div className="ls-hero__word" dir="rtl"><span className="ls-hero__script">{word}</span>{transliteration && <span className="ls-hero__translit" dir="ltr">{transliteration}</span>}</div><div className="ls-hero__details"><p className="ls-hero__definition">{definition}</p><div>{badges.map((badge) => <StatusBadge key={badge.label} tone={badge.tone}>{badge.label}</StatusBadge>)}</div>{children}</div></div></article>;
}
export function StatusBadge({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) { return <span className={`ls-badge ${tone === "neutral" ? "" : `ls-badge--${tone}`}`}>{children}</span>; }
export function AuditNotice({ title = "Audit note", children, ...props }: { title?: string; children: ReactNode } & HTMLAttributes<HTMLDivElement>) { return <div className="ls-notice" role="note" {...props}><span aria-hidden="true">!</span><div><strong>{title}</strong><div>{children}</div></div></div>; }
export function SourcePanel({ title, status, edition, rights, text, sourceHref, rightsHref, children, ...props }: { title: string; status?: ReactNode; edition: string; rights: string; text?: ReactNode; sourceHref?: string; rightsHref?: string; children?: ReactNode } & HTMLAttributes<HTMLElement>) {
  return <article className="ls-source" {...props}><div className="ls-source__head"><h3 className="ls-source__title">{title}</h3>{status}</div>{text && <p className="ls-source__text">{text}</p>}<div className="ls-source__meta">{edition} · {rights}</div><div className="ls-source__links">{sourceHref && <a href={sourceHref} target="_blank" rel="noreferrer">Open source / scan ↗</a>}{rightsHref && <a href={rightsHref} target="_blank" rel="noreferrer">Rights & edition details ↗</a>}{children}</div></article>;
}
export type Occurrence = { reference: string; script: string; translation: string; context?: string };
export function OccurrenceTable({ rows, ...props }: { rows: Occurrence[] } & HTMLAttributes<HTMLDivElement>) {
  return <div className="ls-table-wrap" {...props}><table className="ls-table"><caption className="sr-only">Strong's occurrences</caption><thead><tr><th>Reference</th><th>Headword</th><th>Translation</th><th>Context</th></tr></thead><tbody>{rows.map((row) => <tr key={`${row.reference}-${row.script}`}><td className="ls-table__ref">{row.reference}</td><td className="ls-table__script">{row.script}</td><td>{row.translation}</td><td className="ls-muted">{row.context || "—"}</td></tr>)}</tbody></table></div>;
}
export function StudyButton({ children, variant = "default", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "default" | "primary" | "quiet" }) { return <button className={`ls-button ls-button--${variant}`} {...props}>{children}</button>; }
export function StudyInput(props: InputHTMLAttributes<HTMLInputElement>) { return <input className="ls-input" {...props} />; }