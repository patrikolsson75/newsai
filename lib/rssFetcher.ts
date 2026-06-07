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

function parseRssItems(
  xml: string,
  feedSource: string,
  language: string
): Article[] {
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);
  const now = new Date().toISOString();
  const articles: Article[] = [];

  for (const match of itemMatches) {
    const item = match[1];
    const title = extractTag(item, "title");
    const rawLink = extractTag(item, "link");
    // Atom feeds use <id> or guid for the URL
    const guid = extractTag(item, "guid");
    const link = rawLink || (guid.startsWith("http") ? guid : "");
    const pubDate = extractTag(item, "pubDate") || extractTag(item, "dc:date");
    const description = extractTag(item, "description");

    if (!title || !link) continue;

    articles.push({
      id: `rss-${feedSource}-${simpleHash(link)}`,
      title,
      url: link,
      source: feedSource,
      publishedAt: pubDate ? new Date(pubDate).toISOString() : now,
      fetchedAt: now,
      rawSummary: description.replace(/<[^>]+>/g, "").slice(0, 200),
      language,
    });
  }

  return articles;
}

export async function fetchRssArticles(
  feedUrl: string,
  feedSource: string,
  language = "en"
): Promise<Article[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(feedUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (NewsAI/1.0)" },
      next: { revalidate: 1800 },
    });
    if (!res.ok) throw new Error(`RSS fetch ${res.status} from ${feedUrl}`);

    const xml = await res.text();
    return parseRssItems(xml, feedSource, language);
  } finally {
    clearTimeout(timer);
  }
}
