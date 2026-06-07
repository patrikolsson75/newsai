import type { CategoryConfig } from "./types";

export const userConfig = {
  primaryLanguage: "sv",
  region: "Sweden",
  userName: "Patrik",
  role: "IT-arkitekt / Chefsarkitekt",
};

export const categories: CategoryConfig[] = [
  {
    id: "ai-tech",
    name: "AI och teknik",
    description: "AI, Microsoft, OpenAI, Copilot och teknikutveckling",
    priority: 1,
    keywords: [
      "OpenAI", "Microsoft Copilot", "AI agents", "LLM", "generative AI",
      "Claude", "Gemini", "ChatGPT", "AI", "machine learning", "Anthropic",
    ],
    searchTerms: ["OpenAI", "Anthropic LLM", "AI agents enterprise", "ChatGPT Gemini"],
    whyItMattersTemplate:
      "Relevant för dig som arbetar med AI-strategi, arkitektur och verksamhetsutveckling i större organisationer.",
  },
  {
    id: "architecture-data",
    name: "Arkitektur, information och data",
    description: "Enterprise architecture, data governance, interoperabilitet och informationsstyrning",
    priority: 1,
    keywords: [
      "enterprise architecture", "data governance", "interoperability",
      "master data", "API", "semantic interoperability", "information architecture",
      "data platform", "TOGAF", "ArchiMate",
    ],
    searchTerms: ["data governance", "enterprise architecture", "data mesh", "data interoperability"],
    rssFeeds: [
      { url: "https://feed.infoq.com/", source: "InfoQ", language: "en" },
    ],
    whyItMattersTemplate:
      "Relevant för arkitekter och informationsansvariga som arbetar med målbilder, styrning och dataplattformar.",
  },
  {
    id: "economy-markets",
    name: "Ekonomi och marknad",
    description: "Räntor, inflation, börs och makroekonomi",
    priority: 2,
    keywords: [
      "interest rates", "inflation", "markets", "funds", "technology stocks",
      "Riksbanken", "Nasdaq", "S&P 500", "recession", "Fed",
    ],
    searchTerms: ["inflation interest rates", "stock market S&P 500", "economic recession", "Fed monetary policy"],
    rssFeeds: [
      { url: "https://feeds.bbci.co.uk/news/business/rss.xml", source: "BBC Business", language: "en" },
    ],
    whyItMattersTemplate:
      "Relevant för den som följer makroekonomi, räntutveckling och teknikaktier.",
  },
  {
    id: "motorsport",
    name: "Motorsport",
    description: "Formel 1 och IndyCar",
    priority: 2,
    keywords: [
      "Formula 1", "F1", "IndyCar", "Grand Prix", "Ferrari",
      "Red Bull", "Mercedes", "McLaren", "Verstappen", "Hamilton",
    ],
    searchTerms: ["Formula 1 Grand Prix", "F1 race results", "IndyCar racing"],
    rssFeeds: [
      { url: "https://feeds.bbci.co.uk/sport/formula1/rss.xml", source: "BBC Sport F1", language: "en" },
    ],
    whyItMattersTemplate:
      "Senaste nytt och analys från motorsportvärlden.",
  },
];
