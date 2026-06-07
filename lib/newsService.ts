import { getCategories } from "./settingsDb";
import { fetchRssArticles } from "./rssFetcher";
import { fetchGoogleNewsArticles } from "./googleNewsFetcher";
import { buildStoryClusters, clusterArticles } from "./clustering";
import { rankClusters } from "./ranking";
import { summarizeClusters, type AiStatus } from "./summarizer";
import { readCache, writeCache, clearCache } from "./db";
import { getSourceClicks } from "./clickProfile";
import { mockClusters } from "@/data/mockClusters";
import type { AnyCategory, StoryCluster } from "./types";

const MAX_CLUSTERS_PER_CATEGORY = 6;

async function fetchAndBuildCategory(
  category: AnyCategory
): Promise<StoryCluster[]> {
  const queries = category.searchTerms ?? [];
  const articleLists = await Promise.allSettled([
    // Google News: primary source for all keyword-based search
    queries.length > 0
      ? fetchGoogleNewsArticles(queries)
      : Promise.resolve([]),
    // Optional user-configured RSS feeds
    ...(category.rssFeeds ?? []).map((feed) =>
      fetchRssArticles(feed.url, feed.source, feed.language)
    ),
  ]);

  const articles = articleLists.flatMap((r) =>
    r.status === "fulfilled" ? r.value : []
  );

  if (articles.length === 0) return [];

  const groups = clusterArticles(articles);
  const clusters = buildStoryClusters(groups, category);
  return rankClusters(clusters).slice(0, MAX_CLUSTERS_PER_CATEGORY);
}

async function fetchCategoryWithCache(
  category: AnyCategory,
  forceRefresh: boolean,
  aiStatus: AiStatus
): Promise<StoryCluster[]> {
  if (!forceRefresh) {
    const cached = await readCache(category.id);
    if (cached) return cached;
  }

  let clusters = await fetchAndBuildCategory(category).catch(() => []);

  if (clusters.length === 0) {
    return mockClusters.filter((c) => c.category === category.id);
  }

  // AI summaries – only if probe confirmed quota is OK
  if (aiStatus === "ok") {
    const { clusters: summarized } = await summarizeClusters(clusters);
    clusters = summarized;
  }

  await writeCache(category.id, clusters);
  return clusters;
}

export async function fetchAllNews(
  forceRefresh = false
): Promise<{ clusters: StoryCluster[]; aiStatus: AiStatus }> {
  const { aiStatus } = await summarizeClusters([]);

  const userCategories = (await getCategories())
    .filter((c) => c.enabled)
    .sort((a, b) => a.order - b.order);

  const results = await Promise.allSettled(
    userCategories.map((cat) =>
      fetchCategoryWithCache(cat, forceRefresh, aiStatus)
    )
  );

  const clusters = results.flatMap((r) =>
    r.status === "fulfilled" ? r.value : []
  );

  return { clusters, aiStatus };
}

export function useMockData(): boolean {
  return process.env.USE_REAL_NEWS !== "true";
}

export async function getNewsClusters(forceRefresh = false): Promise<{
  clusters: StoryCluster[];
  usingMockData: boolean;
  aiStatus: AiStatus;
}> {
  if (useMockData()) {
    return {
      clusters: rankClusters(mockClusters),
      usingMockData: true,
      aiStatus: "no_key",
    };
  }

  const [{ clusters: newsClusters, aiStatus }, sourceClicks] = await Promise.all([
    fetchAllNews(forceRefresh),
    getSourceClicks(),
  ]);
  const longReads = mockClusters.filter((c) => c.category === "long-reads");

  return {
    clusters: rankClusters([...newsClusters, ...longReads], sourceClicks),
    usingMockData: false,
    aiStatus,
  };
}

export { clearCache };
