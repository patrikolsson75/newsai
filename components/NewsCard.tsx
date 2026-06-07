import type { StoryCluster } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";

interface NewsCardProps {
  cluster: StoryCluster;
  variant?: "featured" | "standard" | "compact";
}

export function NewsCard({ cluster, variant = "standard" }: NewsCardProps) {
  const primarySource = cluster.articles[0];

  return (
    <article className="bg-white border border-stone-200 rounded-sm p-4 hover:border-stone-400 transition-colors">
      <div className="flex items-start justify-between gap-3 mb-2">
        <h3
          className={`font-semibold text-stone-900 leading-snug ${
            variant === "featured" ? "text-lg" : "text-base"
          }`}
        >
          {cluster.title}
        </h3>
      </div>

      <p className="text-stone-600 text-sm leading-relaxed mb-3">
        {cluster.summary}
      </p>

      <div className="bg-stone-50 border-l-2 border-stone-300 pl-3 py-1 mb-3">
        <p className="text-stone-500 text-xs leading-relaxed">
          <span className="font-medium text-stone-600">Varför det spelar roll: </span>
          {cluster.whyItMatters}
        </p>
      </div>

      <div className="flex items-center justify-between text-xs text-stone-400">
        <div className="flex items-center gap-3">
          <span>{cluster.sourceCount} {cluster.sourceCount === 1 ? "källa" : "källor"}</span>
          <span>{formatRelativeTime(cluster.latestPublishedAt)}</span>
        </div>
        <div className="flex items-center gap-2">
          {cluster.articles.slice(0, 3).map((article) => (
            <a
              key={article.id}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-stone-500 hover:text-stone-800 underline underline-offset-2 transition-colors"
            >
              {article.source}
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}
