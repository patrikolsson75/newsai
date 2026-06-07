import type { StoryCluster } from "@/lib/types";
import { formatRelativeTime } from "@/lib/utils";
import { ArticleLink } from "./ArticleLink";

interface NewsCardProps {
  cluster: StoryCluster;
  variant?: "featured" | "standard" | "compact";
}

export function NewsCard({ cluster, variant = "standard" }: NewsCardProps) {
  const isCompact = variant === "compact";

  return (
    <article className="bg-white border border-stone-200 rounded-sm p-4 hover:border-stone-400 transition-colors flex flex-col gap-2">
      <h3
        className={`font-semibold text-stone-900 leading-snug ${
          variant === "featured" ? "text-base sm:text-lg" : "text-sm sm:text-base"
        }`}
      >
        {cluster.title}
      </h3>

      {!isCompact && (
        <p className="text-stone-500 text-sm leading-relaxed line-clamp-3">
          {cluster.summary}
        </p>
      )}

      {/* Footer: meta + sources in one wrapping row */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-400 mt-auto pt-1 border-t border-stone-100">
        <span>{cluster.sourceCount} {cluster.sourceCount === 1 ? "källa" : "källor"}</span>
        <span>·</span>
        <span>{formatRelativeTime(cluster.latestPublishedAt)}</span>
        {cluster.articles.slice(0, 3).map((article) => (
          <span key={article.id} className="flex items-center gap-x-2">
            <span>·</span>
            <ArticleLink
              href={article.url}
              source={article.source}
              clusterTitle={cluster.title}
              categoryId={cluster.category}
              className="text-stone-500 hover:text-stone-800 underline underline-offset-2 transition-colors truncate max-w-[120px]"
            >
              {article.source}
            </ArticleLink>
          </span>
        ))}
      </div>
    </article>
  );
}
