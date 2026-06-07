import type { Article, AnyCategory, CategoryId, StoryCluster } from "./types";

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "have", "will",
  "been", "are", "was", "were", "has", "had", "but", "not", "what",
  "all", "can", "its", "about", "after", "before", "more", "new",
  "how", "says", "said", "over", "their", "they", "into", "when",
  "som", "och", "att", "det", "den", "ett", "för", "med", "på",
  "till", "av", "är", "har", "inte", "men", "om", "han", "hon",
]);

function extractKeywords(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-zåäö0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3 && !STOP_WORDS.has(w))
  );
}

function overlap(a: Set<string>, b: Set<string>): number {
  let count = 0;
  for (const w of a) if (b.has(w)) count++;
  return count;
}

function deduplicateByUrl(articles: Article[]): Article[] {
  const seen = new Set<string>();
  return articles.filter((a) => {
    if (seen.has(a.url)) return false;
    seen.add(a.url);
    return true;
  });
}

export function clusterArticles(articles: Article[]): Article[][] {
  const unique = deduplicateByUrl(articles);
  const keywords = unique.map((a) => extractKeywords(a.title));
  const used = new Set<number>();
  const clusters: Article[][] = [];

  for (let i = 0; i < unique.length; i++) {
    if (used.has(i)) continue;
    const cluster = [unique[i]];
    used.add(i);

    for (let j = i + 1; j < unique.length; j++) {
      if (used.has(j)) continue;
      if (overlap(keywords[i], keywords[j]) >= 2) {
        cluster.push(unique[j]);
        used.add(j);
      }
    }
    clusters.push(cluster);
  }

  return clusters;
}

function computeRelevanceScore(articles: Article[], keywords: string[]): number {
  const lowerKeywords = keywords.map((k) => k.toLowerCase());
  const scores = articles.map((a) => {
    const title = a.title.toLowerCase();
    const matches = lowerKeywords.filter((k) => title.includes(k)).length;
    return Math.min(matches / 3, 1.0);
  });
  return scores.reduce((s, v) => s + v, 0) / scores.length;
}

export function buildStoryClusters(
  articleGroups: Article[][],
  category: AnyCategory
): StoryCluster[] {
  // Use both the fixed keywords AND the user's search terms for relevance scoring
  // so articles from custom queries aren't penalised for not matching old defaults
  const scoringKeywords = [
    ...(category.keywords ?? []),
    ...(category.searchTerms ?? []),
  ];

  return articleGroups.map((articles, i) => {
    const sorted = [...articles].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
    const lead = sorted[0];
    const sources = [...new Set(sorted.map((a) => a.source))];
    const relevanceScore = computeRelevanceScore(articles, scoringKeywords);

    const summary =
      sources.length > 1
        ? `Rapporteras av ${sources.length} källor, däribland ${sources.slice(0, 3).join(", ")}.`
        : `Rapporterat av ${sources[0]}.`;

    return {
      id: `${category.id}-cluster-${i}`,
      title: lead.title,
      summary,
      whyItMatters: category.whyItMattersTemplate,
      category: category.id as CategoryId,
      articles: sorted,
      sourceCount: sources.length,
      latestPublishedAt: lead.publishedAt,
      relevanceScore,
      importanceScore: relevanceScore,
      freshnessScore: 0,
      totalScore: 0,
    };
  });
}
