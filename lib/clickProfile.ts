import { getRedis } from "./redis";

// ── Redis keys ─────────────────────────────────────────────────────────────
// clicks:sources     Hash  source_name_lc → click_count
// clicks:categories  Hash  categoryId     → click_count
// clicks:words       Hash  word           → click_count

const STOP_WORDS = new Set([
  // English
  "the", "and", "for", "with", "that", "this", "from", "have", "will",
  "been", "are", "was", "were", "has", "had", "but", "not", "what",
  "all", "can", "its", "about", "after", "more", "new", "how", "says",
  "said", "over", "their", "they", "into", "when", "who", "may",
  // Swedish
  "som", "och", "att", "det", "den", "ett", "för", "med", "på",
  "till", "av", "är", "har", "inte", "men", "om", "han", "hon",
  "även", "sina", "sitt", "vara", "efter", "under", "upp",
]);

function extractWords(title: string): string[] {
  return title
    .toLowerCase()
    .replace(/[^a-zåäö0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !STOP_WORDS.has(w))
    .slice(0, 8); // cap Redis writes per click
}

export async function trackClick({
  source,
  title,
  categoryId,
}: {
  source: string;
  title: string;
  categoryId: string;
}): Promise<void> {
  const redis = getRedis();
  const src = source.toLowerCase().trim();

  const ops: Promise<unknown>[] = [
    redis.hincrby("clicks:sources", src, 1),
    redis.hincrby("clicks:categories", categoryId, 1),
    ...extractWords(title).map((w) => redis.hincrby("clicks:words", w, 1)),
  ];

  await Promise.allSettled(ops);
}

export async function getSourceClicks(): Promise<Record<string, number>> {
  const redis = getRedis();
  const raw = await redis.hgetall("clicks:sources");
  if (!raw) return {};
  return Object.fromEntries(
    Object.entries(raw).map(([k, v]) => [k, Number(v)])
  );
}

export interface ClickStats {
  topSources: Array<{ source: string; count: number }>;
  topWords: Array<{ word: string; count: number }>;
  topCategories: Array<{ category: string; count: number }>;
  totalClicks: number;
}

export async function getClickStats(): Promise<ClickStats> {
  const redis = getRedis();
  const [sources, words, categories] = await Promise.all([
    redis.hgetall("clicks:sources"),
    redis.hgetall("clicks:words"),
    redis.hgetall("clicks:categories"),
  ]);

  function ranked(raw: Record<string, unknown> | null) {
    if (!raw) return [];
    return Object.entries(raw)
      .map(([k, v]) => ({ k, count: Number(v) }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  const srcRanked = ranked(sources);
  const totalClicks = srcRanked.reduce((s, { count }) => s + count, 0);

  return {
    topSources: srcRanked.map(({ k, count }) => ({ source: k, count })),
    topWords: ranked(words).map(({ k, count }) => ({ word: k, count })),
    topCategories: ranked(categories).map(({ k, count }) => ({ category: k, count })),
    totalClicks,
  };
}
