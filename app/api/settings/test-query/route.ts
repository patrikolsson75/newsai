import { NextResponse } from "next/server";
import { fetchGoogleNewsArticles } from "@/lib/googleNewsFetcher";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");

  if (!q) {
    return NextResponse.json({ error: "q parameter required" }, { status: 400 });
  }

  try {
    const articles = await fetchGoogleNewsArticles([q], 10);
    return NextResponse.json({
      count: articles.length,
      examples: articles.slice(0, 3).map((a) => ({
        title: a.title,
        source: a.source,
        publishedAt: a.publishedAt,
      })),
    });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
