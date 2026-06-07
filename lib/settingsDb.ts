import { getRedis } from "./redis";
import { categories as defaultCategories } from "./config";
import type { UserCategory } from "./types";

const SETTINGS_KEY = "settings:categories";

function defaultUserCategories(): UserCategory[] {
  return defaultCategories.map((cat, i) => ({
    ...cat,
    enabled: true,
    order: i,
  }));
}

function migrateCategory(cat: UserCategory): UserCategory {
  // Migrate old hnQuery / hnTimespanHours fields
  const c = cat as UserCategory & { hnQuery?: string[]; hnTimespanHours?: number };
  if (c.hnQuery !== undefined && c.searchTerms === undefined) {
    c.searchTerms = c.hnQuery;
  }
  delete c.hnQuery;
  delete c.hnTimespanHours;
  return c;
}

export async function getCategories(): Promise<UserCategory[]> {
  try {
    const data = await getRedis().get<UserCategory[]>(SETTINGS_KEY);
    if (!data) return defaultUserCategories();
    return data.map(migrateCategory);
  } catch {
    return defaultUserCategories();
  }
}

export async function saveCategories(categories: UserCategory[]): Promise<void> {
  await getRedis().set(SETTINGS_KEY, categories);
}

export async function resetCategories(): Promise<void> {
  await getRedis().del(SETTINGS_KEY);
}
