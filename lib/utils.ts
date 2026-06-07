export function formatRelativeTime(isoString: string): string {
  const diffMs = Date.now() - new Date(isoString).getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 60) return `${diffMin} min sedan`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH} tim sedan`;
  const diffD = Math.floor(diffH / 24);
  return `${diffD} dag${diffD !== 1 ? "ar" : ""} sedan`;
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString("sv-SE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
