import assert from "node:assert/strict";
import test from "node:test";
import {
  getCanonicalRedirect,
  isIndexableSeoPath,
  renderSeoHtml,
} from "./seo";

const template = `<!doctype html><html><head>
<title>Default</title>
<meta name="description" content="Default" />
<link rel="canonical" href="https://IsraeliteStudyBible.com/" />
<meta property="og:title" content="Default" />
<meta property="og:description" content="Default" />
<meta property="og:url" content="https://IsraeliteStudyBible.com/" />
<meta name="twitter:title" content="Default" />
<meta name="twitter:description" content="Default" />
<!-- seo:structured-data -->
</head><body><div id="root"><!-- seo:content --><main>Default</main><!-- /seo:content --></div></body></html>`;

test("renders exact homepage SEO metadata and crawlable H1", () => {
  const html = renderSeoHtml(template, "/");
  assert.match(
    html,
    /<title>Israelite Study Bible \| Bible Study &amp; Scripture Research<\/title>/,
  );
  assert.match(html, /<link rel="canonical" href="https:\/\/IsraeliteStudyBible\.com\/" \/>/);
  assert.match(html, /<h1>Israelite Study Bible<\/h1>/);
  assert.match(html, /"@type":"WebApplication"/);
});

test("renders unique canonical metadata for public study pages", () => {
  const html = renderSeoHtml(template, "/strongs?source=menu");
  assert.match(html, /<title>Strong's Concordance Study \| Israelite Study Bible<\/title>/);
  assert.match(
    html,
    /<link rel="canonical" href="https:\/\/IsraeliteStudyBible\.com\/strongs" \/>/,
  );
  assert.match(html, /<h1>Strong's Concordance Study<\/h1>/);
});

test("only curated public pages are indexable", () => {
  assert.equal(isIndexableSeoPath("/search"), true);
  assert.equal(isIndexableSeoPath("/history"), false);
  assert.equal(isIndexableSeoPath("/admin"), false);
  assert.equal(isIndexableSeoPath("/bookmarks"), false);
  assert.equal(isIndexableSeoPath("/missing"), false);
});

test("normalizes HTTP and www requests to the canonical HTTPS domain", () => {
  assert.equal(
    getCanonicalRedirect(
      "israelitestudybible.com",
      "http",
      "/strongs?entry=H430",
    ),
    "https://IsraeliteStudyBible.com/strongs?entry=H430",
  );
  assert.equal(
    getCanonicalRedirect("www.israelitestudybible.com", "https", "/"),
    "https://IsraeliteStudyBible.com/",
  );
  assert.equal(
    getCanonicalRedirect("israelitestudybible.com", "https", "/"),
    null,
  );
  assert.equal(getCanonicalRedirect("127.0.0.1", "http", "/"), null);
});