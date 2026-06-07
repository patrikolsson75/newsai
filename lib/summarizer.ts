import type { StoryCluster } from "./types";

const SYSTEM_PROMPT = `Du är en analytisk nyhetsredaktör som hjälper en svensk IT-arkitekt att förstå vad som är viktigt.
Skriv alltid på svenska. Var saklig, kortfattad och analytisk. Inga klickbeten.
Hitta inte på fakta. Basera allt på de artikelrubriker och källinformation du får.
Separera bekräftade fakta från tolkningar.`;

function buildUserPrompt(cluster: StoryCluster): string {
  const articleList = cluster.articles
    .map((a) => `- "${a.title}" (${a.source})`)
    .join("\n");

  return `Här är en grupp nyhetsartiklar om samma ämne:
${articleList}

Kategori: ${cluster.category}

Returnera ett JSON-objekt med exakt dessa fält:
{
  "title": "En kort, informativ rubrik på svenska (max 12 ord)",
  "summary": "En kortfattad sammanfattning av vad som rapporteras (2-3 meningar, max 60 ord)",
  "whyItMatters": "Varför detta är relevant för en IT-arkitekt/chefsarkitekt i Sverige (1-2 meningar, max 40 ord)"
}

Svara ENBART med JSON, inget annat.`;
}

interface AiSummary {
  title: string;
  summary: string;
  whyItMatters: string;
}

export async function summarizeCluster(
  cluster: StoryCluster
): Promise<AiSummary | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const { OpenAI } = await import("openai");
    const client = new OpenAI({ apiKey });

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(cluster) },
      ],
      temperature: 0.3,
      max_tokens: 300,
      response_format: { type: "json_object" },
    });

    const raw = response.choices[0]?.message?.content;
    if (!raw) return null;

    const parsed = JSON.parse(raw) as AiSummary;
    if (!parsed.title || !parsed.summary || !parsed.whyItMatters) return null;

    return parsed;
  } catch (e) {
    console.error("OpenAI summarize error:", e);
    return null;
  }
}

export type AiStatus = "ok" | "quota_exceeded" | "no_key" | "error";

export async function summarizeClusters(
  clusters: StoryCluster[]
): Promise<{ clusters: StoryCluster[]; aiStatus: AiStatus }> {
  if (!process.env.OPENAI_API_KEY) {
    return { clusters, aiStatus: "no_key" };
  }

  // Quick connectivity probe before processing all clusters
  try {
    const { OpenAI } = await import("openai");
    const probe = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    await probe.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: "ping" }],
      max_tokens: 1,
    });
  } catch (e: unknown) {
    const msg = String(e);
    if (msg.includes("429") || msg.includes("quota")) {
      console.warn("OpenAI quota exceeded – using template summaries");
      return { clusters, aiStatus: "quota_exceeded" };
    }
    console.error("OpenAI probe error:", e);
    return { clusters, aiStatus: "error" };
  }

  // Process concurrently but cap at 5 parallel calls
  const results: StoryCluster[] = [...clusters];

  for (let i = 0; i < clusters.length; i += 5) {
    const batch = clusters.slice(i, i + 5);
    const summaries = await Promise.allSettled(
      batch.map((c) => summarizeCluster(c))
    );

    summaries.forEach((result, j) => {
      const idx = i + j;
      if (result.status === "fulfilled" && result.value) {
        const ai = result.value;
        results[idx] = {
          ...clusters[idx],
          title: ai.title,
          summary: ai.summary,
          whyItMatters: ai.whyItMatters,
        };
      }
    });
  }

  return { clusters: results, aiStatus: "ok" };
}
