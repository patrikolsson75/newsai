# Morgonöversikt – Personlig nyhetsstartsida

En personlig digital tidning för IT-arkitekter. Öppna den på morgonen och få en snabb, prioriterad överblick av vad som är viktigt just nu.

## Starta lokalt

```bash
cd newsai
npm install
npm run dev
```

Öppna [http://localhost:3000](http://localhost:3000).

## Konfiguration

1. Kopiera `.env.example` till `.env.local`
2. Fyll i dina API-nycklar om du vill koppla på riktiga datakällor
3. Utan nycklar visas mockdata automatiskt

```bash
cp .env.example .env.local
```

## Struktur

```
app/
  page.tsx          # Startsida med alla sektioner
  layout.tsx        # HTML-layout och metadata
  globals.css       # Global CSS

components/
  NewsCard.tsx      # Nyhetskort för kluster
  LongReadCard.tsx  # Kort för långläsning
  Section.tsx       # Sektionsomslag med rubrik

lib/
  types.ts          # TypeScript-typer (Article, StoryCluster, Category)
  config.ts         # Användarkonfiguration och kategorier
  ranking.ts        # Rankinglogik för nyhetskluster
  utils.ts          # Hjälpfunktioner (datum, formatering)

data/
  mockClusters.ts   # Mockdata för alla kategorier
```

## Sektioner

| Sektion | Innehåll |
|---|---|
| Läget just nu | De 6 viktigaste klustren just nu, rangordnade |
| AI och teknik | OpenAI, Microsoft, Copilot, AI-agenter |
| Arkitektur, information och data | EA, data governance, interoperabilitet |
| Ekonomi och marknad | Räntor, börs, makroekonomi |
| Motorsport | Formel 1 och IndyCar |
| Långläsning att överväga | 3–5 artiklar värda att lägga i läslistan |

## Rankinglogik

Nyhetskluster rankas med en viktad formel:

```
totalScore =
  sourceCountScore × 0.35 +
  freshnessScore   × 0.25 +
  relevanceScore   × 0.30 +
  sourceQuality    × 0.10
```

Fler källor = högre poäng. Nyare nyheter = högre poäng. Trovärdiga källor (Reuters, BBC, Gartner m.fl.) ger bonus.

## Datakällor (version 2, aktivt)

- **AI och teknik**: Hacker News via Algolia API (senaste 48h, flera queries per kategori)
- **Arkitektur/data**: Hacker News (nischad kategori, faller tillbaka på mockdata vid brist)
- **Ekonomi**: BBC Business RSS
- **Motorsport**: BBC Sport F1 RSS
- **Långläsning**: Kurerade mockartiklar (ersätts i version 3)

Sätt `USE_REAL_NEWS=true` i `.env.local` för att aktivera riktiga nyheter.

## Nästa steg (version 3)

- Lägg till AI-sammanfattning via OpenAI API (bättre summaries än template-text)
- AI-baserad relevansbedömning per kategori
- Spara hämtade artiklar i SQLite (historik + snabbare sidladdning)
- Fler nyhetskällor för ekonomi och arkitektur

## Teknisk stack

- **Next.js 16** med App Router
- **TypeScript**
- **Tailwind CSS**
- SQLite planerat för version 2
- OpenAI API planerat för version 2
