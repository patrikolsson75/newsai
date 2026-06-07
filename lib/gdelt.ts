import type { Article } from "./types";

const GDELT_BASE = "https://api.gdeltproject.org/api/v2/doc/doc";
const FETCH_TIMEOUT_MS = 8000;

interface GdeltArticle {
  url: string;
  title: string;
  seendate: string;
  domain: string;
  language: string;
  sourcecountry: string;
}

interface GdeltResponse {
  articles?: GdeltArticle[];
}

function parseGdeltDate(seendate: string): string {
  const m = seendate.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/);
  if (!m) return new Date().toISOString();
  return `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`;
}

export async function fetchGdeltArticles(
  query: string,
  maxRecords = 30,
  timespan = "24h"
): Promise<Article[]> {
  const params = new URLSearchParams({
    query,
    mode: "artlist",
    maxrecords: String(maxRecords),
    format: "json",
    timespan,
    sort: "DateDesc",
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(`${GDELT_BASE}?${params}`, {
      signal: controller.signal,
      next: { revalidate: 1800 },
    });

    if (!res.ok) throw new Error(`GDELT ${res.status}`);

    const data: GdeltResponse = await res.json();
    const articles = data.articles ?? [];

    const now = new Date().toISOString();
    return articles
      .filter((a) => a.title && a.url)
      .map((a, i) => ({
        id: `gdelt-${Date.now()}-${i}`,
        title: a.title,
        url: a.url,
        source: a.domain,
        publishedAt: parseGdeltDate(a.seendate),
        fetchedAt: now,
        language: a.language?.toLowerCase().startsWith("swed") ? "sv" : "en",
      }));
  } finally {
    clearTimeout(timer);
  }
}
