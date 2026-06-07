import type { StoryCluster } from "@/lib/types";

const now = new Date();
const h = (n: number) => new Date(now.getTime() - n * 60 * 60 * 1000).toISOString();

export const mockClusters: StoryCluster[] = [
  // AI & Tech
  {
    id: "openai-gpt5",
    title: "OpenAI presenterar GPT-5 med kraftigt förbättrad resonemangsförmåga",
    summary:
      "OpenAI har offentliggjort GPT-5, som presterar markant bättre på komplexa resonemang och kodgenerering. Modellen kan hålla längre kontext och är tillgänglig via API direkt.",
    whyItMatters:
      "För arkitekter och beslutsfattare är det relevant eftersom GPT-5:s förbättrade resonemangsförmåga gör AI-agenter mer tillförlitliga i komplexa verksamhetsflöden – ett tydligt steg mot AI i styrning och processer.",
    category: "ai-tech",
    articles: [
      { id: "1a", title: "OpenAI launches GPT-5", url: "https://openai.com", source: "OpenAI Blog", publishedAt: h(2), fetchedAt: h(1), language: "en" },
      { id: "1b", title: "GPT-5 sets new benchmark records", url: "https://theverge.com", source: "The Verge", publishedAt: h(3), fetchedAt: h(2), language: "en" },
      { id: "1c", title: "What GPT-5 means for enterprise AI", url: "https://techcrunch.com", source: "TechCrunch", publishedAt: h(4), fetchedAt: h(3), language: "en" },
    ],
    sourceCount: 3,
    latestPublishedAt: h(2),
    relevanceScore: 0.95,
    importanceScore: 0.9,
    freshnessScore: 0.9,
    totalScore: 0,
  },
  {
    id: "microsoft-copilot-wave3",
    title: "Microsoft Copilot Wave 3 integrerar AI djupare i verksamhetsprocesser",
    summary:
      "Microsoft presenterade Copilot Wave 3 som bland annat inkluderar autonoma agenter för HR, finans och inköp. Agenterna kan nu initiera arbetsflöden utan manuell triggerning.",
    whyItMatters:
      "Skiftet från assistans till autonoma agenter i verksamhetssystem är ett paradigmskifte. Det berör direkt arkitektur, styrning och informationsflöden i stora organisationer.",
    category: "ai-tech",
    articles: [
      { id: "2a", title: "Microsoft Copilot Wave 3 announced", url: "https://microsoft.com", source: "Microsoft Blog", publishedAt: h(5), fetchedAt: h(4), language: "en" },
      { id: "2b", title: "Copilot agents now autonomous in M365", url: "https://theverge.com", source: "The Verge", publishedAt: h(6), fetchedAt: h(5), language: "en" },
      { id: "2c", title: "Enterprise buyers react to Copilot Wave 3", url: "https://reuters.com", source: "Reuters", publishedAt: h(7), fetchedAt: h(6), language: "en" },
      { id: "2d", title: "What Copilot Wave 3 means for CIOs", url: "https://wired.com", source: "Wired", publishedAt: h(8), fetchedAt: h(7), language: "en" },
    ],
    sourceCount: 4,
    latestPublishedAt: h(5),
    relevanceScore: 0.92,
    importanceScore: 0.88,
    freshnessScore: 0.8,
    totalScore: 0,
  },
  {
    id: "eu-ai-act-implementation",
    title: "EU AI Act träder i kraft – företag påbörjar anpassningsarbete",
    summary:
      "De första delarna av EU:s AI-förordning gäller nu fullt ut. Företag med högrisk-AI-system måste dokumentera, testa och certifiera sina modeller. Tillsynsmyndigheterna börjar granska.",
    whyItMatters:
      "Direkt relevant för alla organisationer som bygger eller köper AI-system. Kraven på transparens, dokumentation och riskklassificering påverkar arkitektur- och styrningsarbetet.",
    category: "ai-tech",
    articles: [
      { id: "3a", title: "EU AI Act now in force", url: "https://reuters.com", source: "Reuters", publishedAt: h(10), fetchedAt: h(9), language: "en" },
      { id: "3b", title: "AI Act compliance guide for enterprises", url: "https://wired.com", source: "Wired", publishedAt: h(12), fetchedAt: h(11), language: "en" },
    ],
    sourceCount: 2,
    latestPublishedAt: h(10),
    relevanceScore: 0.88,
    importanceScore: 0.85,
    freshnessScore: 0.65,
    totalScore: 0,
  },

  // Architecture & Data
  {
    id: "gartner-ea-trends",
    title: "Gartner: Komposabel arkitektur och AI-driven integration dominerar 2025",
    summary:
      "Gartners senaste rapport pekar ut komposabel företagsarkitektur och AI-assisterad integration som de viktigaste trenderna. Traditionell SOA-approach minskar i relevans.",
    whyItMatters:
      "Stöder en förflyttning mot mer modulär och anpassningsbar IT-arkitektur. Konsekvenser för plattformsval, API-strategi och styrningsmodeller.",
    category: "architecture-data",
    articles: [
      { id: "4a", title: "Gartner EA trends 2025", url: "https://gartner.com", source: "Gartner", publishedAt: h(15), fetchedAt: h(14), language: "en" },
      { id: "4b", title: "Composable architecture explained", url: "https://infoq.com", source: "InfoQ", publishedAt: h(16), fetchedAt: h(15), language: "en" },
    ],
    sourceCount: 2,
    latestPublishedAt: h(15),
    relevanceScore: 0.90,
    importanceScore: 0.82,
    freshnessScore: 0.45,
    totalScore: 0,
  },
  {
    id: "data-mesh-adoption",
    title: "Data Mesh-adoption ökar i nordiska företag – men styrning förblir utmaning",
    summary:
      "Allt fler nordiska företag inför Data Mesh-principer för att decentralisera dataägarskap. Samtidigt visar undersökning att många kämpar med att etablera gemensam terminologi och styrning.",
    whyItMatters:
      "Spänningen mellan decentralisering och gemensam styrning är kärnan i många dataplattformsprojekt. Relevant för arkitekter som designar målbilder för informationsstyrning.",
    category: "architecture-data",
    articles: [
      { id: "5a", title: "Data Mesh adoption in Nordics", url: "https://di.se", source: "DI.se", publishedAt: h(20), fetchedAt: h(19), language: "sv" },
      { id: "5b", title: "Why Data Mesh governance is hard", url: "https://martinfowler.com", source: "Martin Fowler Blog", publishedAt: h(22), fetchedAt: h(21), language: "en" },
    ],
    sourceCount: 2,
    latestPublishedAt: h(20),
    relevanceScore: 0.92,
    importanceScore: 0.80,
    freshnessScore: 0.40,
    totalScore: 0,
  },

  // Economy & Markets
  {
    id: "riksbanken-rantor",
    title: "Riksbanken håller räntan – signalerar möjlig sänkning i höst",
    summary:
      "Riksbanken lämnade styrräntan oförändrad på 2,75 procent vid sitt majmöte. I kommunikén öppnar banken för en sänkning under hösten om inflationen fortsätter att falla.",
    whyItMatters:
      "En räntenedgång i höst påverkar bolåneräntorna, fastighetsvärden och marknadens riskaptit. Relevant för den som följer makro och fondutveckling.",
    category: "economy-markets",
    articles: [
      { id: "6a", title: "Riksbanken håller räntan", url: "https://di.se", source: "DI.se", publishedAt: h(8), fetchedAt: h(7), language: "sv" },
      { id: "6b", title: "Sweden holds rate, eyes autumn cut", url: "https://reuters.com", source: "Reuters", publishedAt: h(9), fetchedAt: h(8), language: "en" },
      { id: "6c", title: "Swedish inflation falls to 2.1%", url: "https://svd.se", source: "SvD", publishedAt: h(10), fetchedAt: h(9), language: "sv" },
    ],
    sourceCount: 3,
    latestPublishedAt: h(8),
    relevanceScore: 0.78,
    importanceScore: 0.80,
    freshnessScore: 0.72,
    totalScore: 0,
  },
  {
    id: "nasdaq-tech-rally",
    title: "Nasdaq på ny rekordnivå – AI-aktier driver uppgången",
    summary:
      "Nasdaq Composite steg 1,8 procent i torsdagens handel och noterade nytt all-time-high. Nvidia, Microsoft och Alphabet ledde uppgången efter starka rapporter.",
    whyItMatters:
      "AI-driven börsuppgång bekräftar fortsatt stark marknadstro på AI-investeringar. Relevant för den som följer teknikaktier och fondexponering.",
    category: "economy-markets",
    articles: [
      { id: "7a", title: "Nasdaq hits new record", url: "https://bloomberg.com", source: "Bloomberg", publishedAt: h(12), fetchedAt: h(11), language: "en" },
      { id: "7b", title: "Nvidia leads tech rally", url: "https://reuters.com", source: "Reuters", publishedAt: h(13), fetchedAt: h(12), language: "en" },
    ],
    sourceCount: 2,
    latestPublishedAt: h(12),
    relevanceScore: 0.72,
    importanceScore: 0.75,
    freshnessScore: 0.60,
    totalScore: 0,
  },

  // Motorsport
  {
    id: "f1-monaco-gp",
    title: "Monaco Grand Prix: Verstappen på pole, Leclerc och Norris bakom",
    summary:
      "Max Verstappen tog pole position i Monaco med 0,08 sekunder ner till Charles Leclerc. Lando Norris startar trea. Loppet avgörs söndag och väntas bli taktiskt med begränsat omkörningsutrymme.",
    whyItMatters:
      "Monaco är ett av säsongens prestige-lopp. Verstappen leder VM-kampen men Norris pressar hårt – utgången kan vara avgörande för titeldiskussionen.",
    category: "motorsport",
    articles: [
      { id: "8a", title: "Verstappen takes Monaco pole", url: "https://formula1.com", source: "Formula 1", publishedAt: h(6), fetchedAt: h(5), language: "en" },
      { id: "8b", title: "Monaco qualifying analysis", url: "https://autosport.com", source: "Autosport", publishedAt: h(7), fetchedAt: h(6), language: "en" },
      { id: "8c", title: "Leclerc P2 in front of home fans", url: "https://bbc.com/sport", source: "BBC Sport", publishedAt: h(7), fetchedAt: h(6), language: "en" },
    ],
    sourceCount: 3,
    latestPublishedAt: h(6),
    relevanceScore: 0.85,
    importanceScore: 0.82,
    freshnessScore: 0.78,
    totalScore: 0,
  },
  {
    id: "indycar-indy500",
    title: "Indy 500: Palou snabbast i kvalificering – Lundqvist på rad tre",
    summary:
      "Alex Palou slog nytt banlord i kvalificeringen till Indianapolis 500 med 232,4 mph. Svenska Linus Lundqvist startar från sjätte position i sitt första Indy 500.",
    whyItMatters:
      "Indy 500 är IndyCars viktigaste lopp. Palous starka form och Lundqvists debut gör detta till ett spännande lopp att följa.",
    category: "motorsport",
    articles: [
      { id: "9a", title: "Palou fastest in Indy 500 qualifying", url: "https://indycar.com", source: "IndyCar", publishedAt: h(14), fetchedAt: h(13), language: "en" },
      { id: "9b", title: "Lundqvist set for Indy 500 debut", url: "https://motorsport.com", source: "Motorsport.com", publishedAt: h(15), fetchedAt: h(14), language: "en" },
    ],
    sourceCount: 2,
    latestPublishedAt: h(14),
    relevanceScore: 0.88,
    importanceScore: 0.78,
    freshnessScore: 0.45,
    totalScore: 0,
  },

  // Long reads
  {
    id: "longread-ai-governance",
    title: "Hur styrning av AI-system skiljer sig från traditionell IT-styrning",
    summary:
      "Djupgående analys av varför klassiska IT-styrningsramverk inte räcker för AI-system och vad som krävs för att bygga robust AI-governance i stora organisationer.",
    whyItMatters:
      "Direkt relevant för arkitekter som arbetar med att etablera styrningsmodeller för AI i verksamheten.",
    category: "long-reads",
    isLongRead: true,
    readType: "analys",
    articles: [
      { id: "10a", title: "Why AI governance is different", url: "https://hbr.org", source: "Harvard Business Review", publishedAt: h(30), fetchedAt: h(29), language: "en" },
    ],
    sourceCount: 1,
    latestPublishedAt: h(30),
    relevanceScore: 0.95,
    importanceScore: 0.90,
    freshnessScore: 0.20,
    totalScore: 0,
  },
  {
    id: "longread-interoperability-eu",
    title: "EU:s nya direktiv om datainteroperabilitet – vad innebär det för offentlig sektor?",
    summary:
      "Rapport om hur EU:s Data Governance Act och European Interoperability Framework förändrar kraven på offentliga organisationers datadelning och arkitektur.",
    whyItMatters:
      "Offentlig sektor och deras leverantörer behöver anpassa sig. Viktigt underlag för informationsarkitekter och EA-ansvariga.",
    category: "long-reads",
    isLongRead: true,
    readType: "rapport",
    articles: [
      { id: "11a", title: "EU data interoperability directive explained", url: "https://europa.eu", source: "European Commission", publishedAt: h(48), fetchedAt: h(47), language: "en" },
    ],
    sourceCount: 1,
    latestPublishedAt: h(48),
    relevanceScore: 0.90,
    importanceScore: 0.85,
    freshnessScore: 0.10,
    totalScore: 0,
  },
  {
    id: "longread-f1-tech-2025",
    title: "Teknisk djupdykning: Varför McLarens aerodynamik dominerar 2025",
    summary:
      "Detaljerad genomgång av McLarens tekniska förbättringar under 2024–2025 och hur deras grund-downforce-filosofi skiljer sig från Red Bulls och Ferraris approach.",
    whyItMatters:
      "Ger en djupare förståelse för varför Norris och McLaren är så konkurrenskraftiga och vad som kan förändras under säsongen.",
    category: "long-reads",
    isLongRead: true,
    readType: "fördjupning",
    articles: [
      { id: "12a", title: "McLaren 2025 aero explained", url: "https://autosport.com", source: "Autosport", publishedAt: h(36), fetchedAt: h(35), language: "en" },
    ],
    sourceCount: 1,
    latestPublishedAt: h(36),
    relevanceScore: 0.85,
    importanceScore: 0.70,
    freshnessScore: 0.15,
    totalScore: 0,
  },
];
