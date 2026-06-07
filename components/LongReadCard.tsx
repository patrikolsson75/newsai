import type { StoryCluster } from "@/lib/types";

const readTypeLabel: Record<string, string> = {
  analys: "Analys",
  rapport: "Rapport",
  intervju: "Intervju",
  fördjupning: "Fördjupning",
};

interface LongReadCardProps {
  cluster: StoryCluster;
}

export function LongReadCard({ cluster }: LongReadCardProps) {
  const article = cluster.articles[0];

  return (
    <article className="bg-white border border-stone-200 rounded-sm p-4 hover:border-stone-400 transition-colors">
      <div className="flex items-start gap-3">
        {cluster.readType && (
          <span className="shrink-0 text-xs font-medium text-stone-500 bg-stone-100 px-2 py-0.5 rounded-sm mt-0.5">
            {readTypeLabel[cluster.readType] ?? cluster.readType}
          </span>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-stone-900 text-base leading-snug mb-1">
            {cluster.title}
          </h3>
          <p className="text-stone-600 text-sm leading-relaxed mb-2">
            {cluster.whyItMatters}
          </p>
          <div className="flex items-center gap-2 text-xs text-stone-400">
            <span>{article.source}</span>
            <span>·</span>
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-500 hover:text-stone-800 underline underline-offset-2 transition-colors"
            >
              Öppna artikel
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
