import { getRedis } from "./redis";
import type { StoryCluster } from "./types";

const CACHE_TTL_SECONDS = 30 * 60; // 30 min

export async function readCache(category: string): Promise<StoryCluster[] | null> {
  try {
    const data = await getRedis().get<StoryCluster[]>(`cache:${category}`);
    return data ?? null;
  } catch {
    return null;
  }
}

export async function writeCache(category: string, clusters: StoryCluster[]): Promise<void> {
  try {
    await Promise.all([
      getRedis().set(`cache:${category}`, clusters, { ex: CACHE_TTL_SECONDS }),
      getRedis().set("fetch:lasttime", Date.now()),
    ]);
  } catch (e) {
    console.error("writeCache error:", e);
  }
}

export async function clearCache(category?: string): Promise<void> {
  try {
    const redis = getRedis();
    if (category) {
      await redis.del(`cache:${category}`);
    } else {
      const keys = await redis.keys("cache:*");
      if (keys.length > 0) await redis.del(...keys as [string, ...string[]]);
    }
  } catch (e) {
    console.error("clearCache error:", e);
  }
}

export async function getLastFetchTime(): Promise<Date | null> {
  try {
    const ts = await getRedis().get<number>("fetch:lasttime");
    return ts ? new Date(ts) : null;
  } catch {
    return null;
  }
}
