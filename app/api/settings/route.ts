import { NextResponse } from "next/server";
import { getCategories, saveCategories, resetCategories } from "@/lib/settingsDb";
import { clearCache } from "@/lib/db";
import type { UserCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const categories = await getCategories();
  return NextResponse.json(categories);
}

export async function PUT(req: Request) {
  try {
    const body = (await req.json()) as UserCategory[];
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: "Expected array" }, { status: 400 });
    }
    await saveCategories(body);
    await clearCache();
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function DELETE() {
  await resetCategories();
  await clearCache();
  return NextResponse.json({ ok: true });
}
