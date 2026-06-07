import type { StoryCluster } from "./types";

const WEIGHTS = {
  sourceCount: 0.35,
  freshness: 0.25,
  relevance: 0.30,
  sourceQuality: 0.10,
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

export function scoreCluster(cluster: StoryCluster): StoryCluster {
  const freshnessScore = computeFreshnessScore(cluster.latestPublishedAt);
  const sourceCountScore = computeSourceCountScore(cluster.sourceCount);
  const sourceQualityScore = computeSourceQualityScore(cluster.articles);

  const totalScore =
    sourceCountScore * WEIGHTS.sourceCount +
    freshnessScore * WEIGHTS.freshness +
    cluster.relevanceScore * WEIGHTS.relevance +
    sourceQualityScore * WEIGHTS.sourceQuality;

  return {
    ...cluster,
    freshnessScore,
    totalScore,
  };
}

export function rankClusters(clusters: StoryCluster[]): StoryCluster[] {
  return clusters.map(scoreCluster).sort((a, b) => b.totalScore - a.totalScore);
}
