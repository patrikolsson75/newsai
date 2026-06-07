"use client";

interface ArticleLinkProps {
  href: string;
  source: string;
  clusterTitle: string;
  categoryId: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Client component — wraps an <a> tag and silently POSTs a click event
 * to /api/track without blocking or delaying navigation.
 */
export function ArticleLink({
  href,
  source,
  clusterTitle,
  categoryId,
  children,
  className,
}: ArticleLinkProps) {
  function track() {
    // fire-and-forget: never blocks navigation
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ source, title: clusterTitle, categoryId }),
    }).catch(() => {});
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={track}
      className={className}
    >
      {children}
    </a>
  );
}
