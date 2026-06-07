import { getNewsClusters } from "@/lib/newsService";
import { getLastFetchTime } from "@/lib/db";
import { getCategories } from "@/lib/settingsDb";
import { NewsCard } from "@/components/NewsCard";
import { LongReadCard } from "@/components/LongReadCard";
import { Section } from "@/components/Section";
import { SpoilerSection } from "@/components/SpoilerSection";
import { RefreshButton } from "@/components/RefreshButton";
import { formatRelativeTime } from "@/lib/utils";
import type { StoryCluster } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { clusters, usingMockData, aiStatus } = await getNewsClusters();

  // Load user categories (sorted by order, enabled only)
  const [userCategories, lastFetch] = await Promise.all([
    getCategories().then((cats) =>
      cats.filter((c) => c.enabled).sort((a, b) => a.order - b.order)
    ),
    usingMockData ? Promise.resolve(null) : getLastFetchTime(),
  ]);
  // "Läget just nu" = top-ranked cluster per category (excluding long-reads)
  const topClusterIds = new Set<string>();
  const topClusters: StoryCluster[] = [];

  for (const cat of userCategories) {
    if (cat.id === "long-reads") continue;
    if (cat.sensitive) continue; // skip spoiler-protected categories in the top section
    const catClusters = clusters.filter((c) => c.category === cat.id);
    if (catClusters.length > 0) {
      topClusters.push(catClusters[0]);
      topClusterIds.add(catClusters[0].id);
    }
  }

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <h1 className="text-base font-bold text-stone-900 tracking-tight shrink-0">
            Morgonöversikt
          </h1>
          <div className="flex items-center gap-2">
            {lastFetch && (
              <span className="hidden sm:block text-xs text-stone-400 whitespace-nowrap">
                {formatRelativeTime(lastFetch.toISOString())}
              </span>
            )}
            {!usingMockData && <RefreshButton />}
            <a
              href="/settings"
              className="text-xs text-stone-400 hover:text-stone-700 border border-stone-200 hover:border-stone-400 px-2.5 py-1.5 rounded-sm transition-colors whitespace-nowrap"
            >
              ⚙ Inställningar
            </a>
          </div>
        </div>
      </header>

      {/* Status banners */}
      {usingMockData && (
        <div className="bg-amber-50 border-b border-amber-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2">
            <p className="text-xs text-amber-700">
              Mockdata visas. Sätt{" "}
              <code className="bg-amber-100 px-1 rounded">USE_REAL_NEWS=true</code>{" "}
              i <code className="bg-amber-100 px-1 rounded">.env.local</code> för riktiga nyheter.
            </p>
          </div>
        </div>
      )}
      {!usingMockData && aiStatus === "ok" && (
        <div className="bg-emerald-50 border-b border-emerald-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2">
            <p className="text-xs text-emerald-700">
              AI-sammanfattningar aktiverade via OpenAI.
            </p>
          </div>
        </div>
      )}
      {!usingMockData && aiStatus === "quota_exceeded" && (
        <div className="bg-orange-50 border-b border-orange-200">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2">
            <p className="text-xs text-orange-700">
              OpenAI-kvoten är slut – standardtexter visas.{" "}
              <a
                href="https://platform.openai.com/account/billing"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Lägg till credits
              </a>{" "}
              och tryck Uppdatera.
            </p>
          </div>
        </div>
      )}

      <main className="max-w-4xl mx-auto px-3 sm:px-6 py-5 sm:py-8">

        {/* Läget just nu — best cluster from each category */}
        <Section
          title="Läget just nu"
          description="Det viktigaste från varje ämne just nu"
          accent
        >
          {topClusters.length > 0 ? (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                {topClusters.slice(0, 2).map((cluster) => (
                  <NewsCard key={cluster.id} cluster={cluster} variant="featured" />
                ))}
              </div>
              {topClusters.length > 2 && (
                <div className="grid gap-3 sm:grid-cols-3 mt-3">
                  {topClusters.slice(2).map((cluster) => (
                    <NewsCard key={cluster.id} cluster={cluster} variant="compact" />
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-stone-400 italic">Inga nyheter hämtade ännu.</p>
          )}
        </Section>

        {/* Dynamic category sections — remaining clusters (top already shown above) */}
        {userCategories.map((cat) => {
          // For sensitive categories: show ALL clusters (they're all hidden behind spoiler)
          // For normal categories: exclude the top cluster (already shown above)
          const catClusters = clusters.filter((c) => c.category === cat.id);
          const remaining = cat.sensitive
            ? catClusters
            : catClusters.filter((c) => !topClusterIds.has(c.id));

          if (remaining.length === 0) return null;

          const isLongReads = cat.id === "long-reads";

          const content = isLongReads ? (
            <div className="grid gap-3">
              {remaining.map((cluster) => (
                <LongReadCard key={cluster.id} cluster={cluster} />
              ))}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {remaining.map((cluster) => (
                <NewsCard key={cluster.id} cluster={cluster} />
              ))}
            </div>
          );

          if (cat.sensitive) {
            return (
              <SpoilerSection
                key={cat.id}
                title={cat.name}
                clusterCount={remaining.length}
              >
                {content}
              </SpoilerSection>
            );
          }

          return (
            <Section key={cat.id} title={cat.name} description={cat.description}>
              {content}
            </Section>
          );
        })}

      </main>

      <footer className="border-t border-stone-200 bg-white mt-4">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <p className="text-xs text-stone-400 text-center">
            Personlig nyhetsöversikt · Alla artiklar länkas till originalkällorna
          </p>
        </div>
      </footer>
    </div>
  );
}
