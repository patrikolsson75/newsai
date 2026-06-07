import type { Article } from "./types";

const HN_API = "https://hn.algolia.com/api/v1/search_by_date";
const FETCH_TIMEOUT_MS = 8000;

interface HnHit {
  objectID: string;
  title: string;
  url?: string;
  created_at: string;
  points: number;
  num_comments: number;
}

interface HnResponse {
  hits: HnHit[];
}

async function fetchSingleQuery(
  query: string,
  hitsPerPage: number,
  since: number
): Promise<Article[]> {
  const params = new URLSearchParams({
    query,
    tags: "story",
    hitsPerPage: String(hitsPerPage),
    numericFilters: `created_at_i>${since}`,
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(`${HN_API}?${params}`, {
      signal: controller.signal,
      headers: { "User-Agent": "NewsAI/1.0" },
      next: { revalidate: 1800 },
    });
    if (!res.ok) throw new Error(`HN API ${res.status}`);

    const data: HnResponse = await res.json();
    const now = new Date().toISOString();

    return data.hits
      .filter((h) => h.title && h.url)
      .map((h) => ({
        id: `hn-${h.objectID}`,
        title: h.title,
        url: h.url!,
        source: extractDomain(h.url!),
        publishedAt: h.created_at,
        fetchedAt: now,
        rawSummary: `${h.points} poäng · ${h.num_comments} kommentarer på Hacker News`,
        language: "en",
      }));
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchHnArticles(
  queries: string[],
  hitsPerPage = 15,
  timespanHours = 48
): Promise<Article[]> {
  const since = Math.floor(Date.now() / 1000) - timespanHours * 3600;

  const results = await Promise.allSettled(
    queries.map((q) => fetchSingleQuery(q, hitsPerPage, since))
  );

  const seen = new Set<string>();
  const articles: Article[] = [];

  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    for (const article of result.value) {
      if (!seen.has(article.id)) {
        seen.add(article.id);
        articles.push(article);
      }
    }
  }

  return articles;
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}
