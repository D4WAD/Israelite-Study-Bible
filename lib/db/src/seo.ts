const SITE_URL = "https://IsraeliteStudyBible.com";

type SeoPage = {
  title: string;
  description: string;
  heading: string;
  intro: string;
  details: string;
};

const pages: Record<string, SeoPage> = {
  "/": {
    title: "Israelite Study Bible | Bible Study & Scripture Research",
    description:
      "Israelite Study Bible is an online Bible study and scripture research app with 82 books, Strong's Concordance, dictionaries, maps, and study tools.",
    heading: "Israelite Study Bible",
    intro:
      "Israelite Study Bible is an online Bible study and scripture research application for reading, searching, and understanding Scripture.",
    details:
      "Read 82 books, compare Bible versions, research words with Strong's Concordance, consult Bible dictionaries, and explore maps and historical study resources.",
  },
  "/search": {
    title: "Scripture Search | Israelite Study Bible",
    description:
      "Search Scripture by word or phrase across Bible books and translations with the Israelite Study Bible scripture research tools.",
    heading: "Scripture Search",
    intro:
      "Search Scripture by word or phrase and move directly from matching verses into deeper Bible study.",
    details:
      "Use Scripture Search alongside Strong's Concordance, Bible dictionaries, maps, and the full Israelite Study Bible reader.",
  },
  "/strongs": {
    title: "Strong's Concordance Study | Israelite Study Bible",
    description:
      "Study biblical Hebrew and Greek words with Strong's numbers, definitions, usage, and linked Scripture in Israelite Study Bible.",
    heading: "Strong's Concordance Study",
    intro:
      "Research the Hebrew and Greek words behind Scripture with Strong's numbers, definitions, and verse usage.",
    details:
      "Move between concordance entries and Bible passages to study words in context with Israelite Study Bible.",
  },
  "/dictionary": {
    title: "Bible Dictionary | Israelite Study Bible",
    description:
      "Research biblical people, places, words, and topics with the Bible dictionary tools in Israelite Study Bible.",
    heading: "Bible Dictionary",
    intro:
      "Research biblical people, places, words, and topics with an integrated Bible dictionary.",
    details:
      "Connect dictionary research with Scripture passages, concordance entries, maps, and historical study resources.",
  },
  "/crudens": {
    title: "Cruden's Concordance | Israelite Study Bible",
    description:
      "Explore Cruden's Concordance entries and related Scripture references in the Israelite Study Bible research application.",
    heading: "Cruden's Concordance",
    intro:
      "Explore concordance entries and related Scripture references using Cruden's classic study resource.",
    details:
      "Continue from each topic into the Bible reader and other connected Israelite Study Bible research tools.",
  },
  "/maps": {
    title: "Bible Maps & Places | Israelite Study Bible",
    description:
      "Explore biblical places and geographic context with Bible maps and connected Scripture study in Israelite Study Bible.",
    heading: "Bible Maps and Places",
    intro:
      "Explore biblical places and geographic context with maps connected to Scripture study.",
    details:
      "Use maps with the Bible reader, dictionaries, concordances, and historical resources to understand passages in context.",
  },
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function normalizedPath(requestUrl: string): string {
  try {
    const path = new URL(requestUrl, SITE_URL).pathname;
    return path !== "/" ? path.replace(/\/+$/, "") : "/";
  } catch {
    return "/";
  }
}

export function isIndexableSeoPath(requestUrl: string): boolean {
  return normalizedPath(requestUrl) in pages;
}

export function getCanonicalRedirect(
  hostname: string,
  protocol: string,
  originalUrl: string,
): string | null {
  const normalizedHost = hostname.toLowerCase();
  const isCanonicalHost = normalizedHost === "israelitestudybible.com";
  const isWwwHost = normalizedHost === "www.israelitestudybible.com";

  if ((isCanonicalHost && protocol !== "https") || isWwwHost) {
    return `${SITE_URL}${originalUrl.startsWith("/") ? originalUrl : `/${originalUrl}`}`;
  }

  return null;
}

export function renderSeoHtml(template: string, requestUrl: string): string {
  const path = normalizedPath(requestUrl);
  const page = pages[path] ?? pages["/"];
  const canonical = `${SITE_URL}${path === "/" ? "/" : path}`;
  const image = `${SITE_URL}/icon-512.png`;
  const structuredData = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Israelite Study Bible",
        url: `${SITE_URL}/`,
        logo: image,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Israelite Study Bible",
        alternateName: ["IsraeliteStudyBible", "IsraeliteStudyBible.com"],
        url: `${SITE_URL}/`,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: ["en", "es"],
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#application`,
        name: "Israelite Study Bible",
        url: `${SITE_URL}/`,
        applicationCategory: "EducationalApplication",
        operatingSystem: "Web",
        description: pages["/"].description,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  }).replaceAll("<", "\\u003c");

  const content = `<main>
        <h1>${escapeHtml(page.heading)}</h1>
        <p>${escapeHtml(page.intro)}</p>
        <h2>Study with Israelite Study Bible</h2>
        <p>${escapeHtml(page.details)}</p>
        <nav aria-label="Bible study resources">
          <a href="/">Read the Bible</a>
          <a href="/search">Search Scripture</a>
          <a href="/strongs">Strong's Concordance</a>
          <a href="/dictionary">Bible Dictionary</a>
          <a href="/crudens">Cruden's Concordance</a>
          <a href="/maps">Bible Maps</a>
        </nav>
      </main>`;

  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${escapeHtml(page.description)}" />`,
    )
    .replace(
      /<link rel="canonical" href="[^"]*" \/>/,
      `<link rel="canonical" href="${canonical}" />`,
    )
    .replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${escapeHtml(page.title)}" />`,
    )
    .replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${escapeHtml(page.description)}" />`,
    )
    .replace(
      /<meta property="og:url" content="[^"]*" \/>/,
      `<meta property="og:url" content="${canonical}" />`,
    )
    .replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`,
    )
    .replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`,
    )
    .replace(
      "<!-- seo:structured-data -->",
      `<script type="application/ld+json">${structuredData}</script>`,
    )
    .replace(
      /<!-- seo:content -->[\s\S]*?<!-- \/seo:content -->/,
      `<!-- seo:content -->\n      ${content}\n      <!-- /seo:content -->`,
    );
}