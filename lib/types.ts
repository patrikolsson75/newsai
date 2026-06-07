export interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: string;
  fetchedAt: string;
  rawSummary?: string;
  contentSnippet?: string;
  categoryCandidate?: string;
  language: string;
}

export interface StoryCluster {
  id: string;
  title: string;
  summary: string;
  whyItMatters: string;
  category: CategoryId;
  articles: Article[];
  sourceCount: number;
  latestPublishedAt: string;
  relevanceScore: number;
  importanceScore: number;
  freshnessScore: number;
  totalScore: number;
  isLongRead?: boolean;
  readType?: "analys" | "rapport" | "intervju" | "fördjupning";
}

export interface RssFeed {
  url: string;
  source: string;
  language?: string;
}

export interface CategoryConfig {
  id: CategoryId;
  name: string;
  description: string;
  keywords: string[];
  priority: number;
  searchTerms?: string[]; // searched on Google News
  rssFeeds?: RssFeed[];
  whyItMattersTemplate: string;
}

// Persistent user-editable version, stored in SQLite
export interface UserCategory extends Omit<CategoryConfig, "id"> {
  id: string; // user categories can have arbitrary ids
  enabled: boolean;
  order: number;
  sensitive?: boolean; // spoiler protection — content hidden until user taps "Visa"
}

// Union type accepted by fetch/cluster functions
export type AnyCategory = CategoryConfig | UserCategory;

export type CategoryId =
  | "top"
  | "ai-tech"
  | "architecture-data"
  | "economy-markets"
  | "motorsport"
  | "long-reads";
