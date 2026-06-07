import { NextResponse } from "next/server";
import { getNewsClusters } from "@/lib/newsService";

export const dynamic = "force-dynamic";

export async function POST() {
  if (process.env.USE_REAL_NEWS !== "true") {
    return NextResponse.json(
      { error: "USE_REAL_NEWS is not enabled" },
      { status: 400 }
    );
  }

  try {
    await getNewsClusters(true); // forceRefresh = true
    return NextResponse.json({ ok: true, refreshedAt: new Date().toISOString() });
  } catch (err) {
    return NextResponse.json(
      { error: String(err) },
      { status: 500 }
    );
  }
}
