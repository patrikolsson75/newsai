import { NextResponse } from "next/server";
import { trackClick } from "@/lib/clickProfile";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { source, title, categoryId } = body as {
      source?: string;
      title?: string;
      categoryId?: string;
    };

    if (!source || !title || !categoryId) {
      return NextResponse.json({ error: "source, title och categoryId krävs" }, { status: 400 });
    }

    await trackClick({ source, title, categoryId });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
