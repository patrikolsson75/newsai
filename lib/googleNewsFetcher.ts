import type { Article } from "./types";

const FETCH_TIMEOUT_MS = 8000;

function simpleHash(str: string): string {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h).toString(36);
}

function parseCdata(str: string): string {
  return str.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim();
}

function extractTag(xml: string, tag: string): string {
  const m =
    new RegExp(`<${tag}(?:[^>]*)>([\\s\\S]*?)<\\/${tag}>`, "i").exec(xml) ??
    new RegExp(`<${tag}(?:[^>]*)/>`).exec(xml);
  return m ? parseCdata(m[1] ?? "") : "";
}

/** Google News items include <source url="...">Name</source> */
function extractSourceName(itemXml: string): string {
  const m = /<source[^>]*>([\s\S]*?)<\/source>/i.exec(itemXml);
  return m ? parseCdata(m[1]).trim() : "";
}

/** Google News appends " - Source Name" to titles — strip it */
function cleanTitle(raw: string, source: string): string {
  const suffix = ` - ${source}`;
  return raw.endsWith(suffix) ? raw.slice(0, -suffix.length).trim() : raw.trim();
}

function parseItems(xml: string): Article[] {
  const now = new Date().toISOString();
  const articles: Article[] = [];
  const seen = new Set<string>();

  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const item = m[1];
    const rawTitle = extractTag(item, "title");
    const link = extractTag(item, "link") || extractTag(item, "guid");
    const pubDate = extractTag(item, "pubDate");
    const source = extractSourceName(item) || "Google News";

    if (!rawTitle || !link) continue;

    const title = cleanTitle(rawTitle, source);
    const id = `gn-${simpleHash(link + title)}`;
    if (seen.has(id)) continue;
    seen.add(id);

    articles.push({
      id,
      title,
      url: link.trim(),
      source,
      publishedAt: pubDate ? new Date(pubDate).toISOString() : now,
      fetchedAt: now,
      language: "en",
    });
  }

  return articles;
}

/**
 * Fetches Google News RSS for each query in parallel and merges results.
 * Deduplicates across queries by article id.
 */
export async function fetchGoogleNewsArticles(
  queries: string[],
  maxPerQuery = 20
): Promise<Article[]> {
  const seen = new Set<string>();
  const all: Article[] = [];

  await Promise.allSettled(
    queries.map(async (q) => {
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en&gl=US&ceid=US:en`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

      try {
        const res = await fetch(url, {
          signal: controller.signal,
          headers: { "User-Agent": "Mozilla/5.0 (NewsAI/1.0)" },
          next: { revalidate: 1800 },
        });
        if (!res.ok) return;

        const xml = await res.text();
        for (const article of parseItems(xml).slice(0, maxPerQuery)) {
          if (!seen.has(article.id)) {
            seen.add(article.id);
            all.push(article);
          }
        }
      } finally {
        clearTimeout(timer);
      }
    })
  );

  return all;
}
