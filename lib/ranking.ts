import type { StoryCluster } from "./types";

const WEIGHTS = {
  sourceCount: 0.35,
  freshness: 0.25,
  relevance: 0.28,
  sourceQuality: 0.07,
  affinity: 0.05, // boost for sources the user actually clicks
};

const TRUSTED_SOURCES = [
  "reuters",
  "associated press",
  "bbc",
  "financial times",
  "bloomberg",
  "the economist",
  "wall street journal",
  "new york times",
  "the guardian",
  "the verge",
  "ars technica",
  "techcrunch",
  "wired",
  "mit technology review",
  "nature",
  "science",
  "di.se",
  "svd",
  "dn.se",
  "gartner",
  "mckinsey",
  "forrester",
];

function computeFreshnessScore(publishedAt: string): number {
  const ageHours =
    (Date.now() - new Date(publishedAt).getTime()) / (1000 * 60 * 60);
  if (ageHours < 2) return 1.0;
  if (ageHours < 6) return 0.85;
  if (ageHours < 12) return 0.7;
  if (ageHours < 24) return 0.5;
  if (ageHours < 48) return 0.3;
  return 0.1;
}

function computeSourceCountScore(count: number): number {
  if (count >= 5) return 1.0;
  if (count === 4) return 0.8;
  if (count === 3) return 0.6;
  if (count === 2) return 0.4;
  return 0.2;
}

function computeSourceQualityScore(articles: StoryCluster["articles"]): number {
  const sources = articles.map((a) => a.source.toLowerCase());
  const trustedCount = sources.filter((s) =>
    TRUSTED_SOURCES.some((t) => s.includes(t))
  ).length;
  return Math.min(trustedCount / articles.length, 1.0);
}

/**
 * Affinity score — 0..1 based on how often the user has clicked articles
 * from the sources in this cluster. Normalised against the user's top source.
 * Returns 0 when there is no click history yet (cold start).
 */
function computeAffinityScore(
  articles: StoryCluster["articles"],
  sourceClicks: Record<string, number>
): number {
  const maxClicks = Math.max(...Object.values(sourceClicks), 1);
  if (maxClicks === 0) return 0;
  const best = articles.reduce((top, a) => {
    const clicks = sourceClicks[a.source.toLowerCase()] ?? 0;
    return Math.max(top, clicks);
  }, 0);
  return best / maxClicks;
}

export function scoreCluster(
  cluster: StoryCluster,
  sourceClicks: Record<string, number> = {}
): StoryCluster {
  const freshnessScore = computeFreshnessScore(cluster.latestPublishedAt);
  const sourceCountScore = computeSourceCountScore(cluster.sourceCount);
  const sourceQualityScore = computeSourceQualityScore(cluster.articles);
  const affinityScore = computeAffinityScore(cluster.articles, sourceClicks);

  const totalScore =
    sourceCountScore * WEIGHTS.sourceCount +
    freshnessScore * WEIGHTS.freshness +
    cluster.relevanceScore * WEIGHTS.relevance +
    sourceQualityScore * WEIGHTS.sourceQuality +
    affinityScore * WEIGHTS.affinity;

  return {
    ...cluster,
    freshnessScore,
    totalScore,
  };
}

export function rankClusters(
  clusters: StoryCluster[],
  sourceClicks: Record<string, number> = {}
): StoryCluster[] {
  return clusters
    .map((c) => scoreCluster(c, sourceClicks))
    .sort((a, b) => b.totalScore - a.totalScore);
}
