import { NextResponse } from "next/server";
import { readCache } from "@/lib/db";
import { getCategories } from "@/lib/settingsDb";

export const dynamic = "force-dynamic";

export async function GET() {
  const categories = await getCategories();
  const status: Record<string, { count: number; hasCache: boolean }> = {};

  await Promise.all(
    categories.map(async (cat) => {
      const cached = await readCache(cat.id);
      status[cat.id] = {
        hasCache: cached !== null,
        count: cached?.length ?? 0,
      };
    })
  );

  return NextResponse.json(status);
}
