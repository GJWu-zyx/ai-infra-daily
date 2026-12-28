import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { XMLParser } from "fast-xml-parser";
import {
  CATEGORY_META,
  classifyStory,
  escapeXml,
  extractImage,
  formatExcerpt,
  normalizeUrl,
  normalizeWhitespace,
  recencyBoost,
  relevanceScore,
  titleKey,
  truncate,
  xmlValue
} from "./lib/news.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUTPUT_DIR = path.join(ROOT, "data");
const NOW = process.env.COLLECT_NOW ? new Date(process.env.COLLECT_NOW) : new Date();
const MAX_AGE_DAYS = 14;
const MAX_STORIES = 48;
const SITE_URL = "https://GJWu-zyx.github.io/ai-infra-daily";
const USER_AGENT = `AI-Infra-Daily/1.0 (+${SITE_URL})`;
const TRANSLATE_ENDPOINT = "https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=auto&tl=zh-CN";
const TRANSLATION_VERSION = 2;
const PUBLISHER_BONUS = new Map([
  ["reuters.com", 6],
  ["bloomberg.com", 5],
  ["ft.com", 6],
  ["theregister.com", 6],
  ["datacenterdynamics.com", 6],
  ["semiengineering.com", 6],
  ["nextplatform.com", 6],
  ["servethehome.com", 6],
  ["blocksandfiles.com", 5],
  ["skhynix.com", 24],
  ["news.skhynix.com", 24],
  ["samsung.com", 20],
  ["micron.com", 20],
  ["nvidia.com", 20],
  ["intel.com", 20],
  ["amd.com", 20],
  ["tsmc.com", 20],
  ["ieee.org", 5],
  ["techcrunch.com", 4],
  ["theverge.com", 3],
  ["arstechnica.com", 4],
  ["wired.com", 3],
  ["venturebeat.com", 3],
  ["cnbc.com", 3],
  ["restofworld.org", 3],
  ["hpcwire.com", 4],
  ["tomshardware.com", 3],
  ["anandtech.com", 4],
  ["github.blog", 4],
  ["huggingface.co", 4],
  ["openai.com", 4],
  ["deepmind.google", 4]
]);

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  cdataPropName: "#cdata",
  textNodeName: "#text",
  parseTagValue: false,
  trimValues: true,
  processEntities: true
});

const SOURCES = [
  {
    id: "next-platform",
    name: "The Next Platform",
    shortName: "NEXT",
    url: "https://www.nextplatform.com/feed/",
    siteUrl: "https://www.nextplatform.com/",
    type: "rss",
    tier: 8,
    maxItems: 24,
    category: "datacenter"
  },
  {
    id: "semianalysis",
    name: "SemiAnalysis",
    shortName: "SEMI",
    url: "https://semianalysis.com/feed/",
    siteUrl: "https://semianalysis.com/",
    type: "rss",
    tier: 8,
    maxItems: 18,
    category: "compute"
  },
  {
    id: "nvidia",
    name: "NVIDIA Blog",
    shortName: "NVDA",
    url: "https://blogs.nvidia.com/feed/",
    siteUrl: "https://blogs.nvidia.com/",
    type: "rss",
    tier: 5,
    maxItems: 20,
    category: "compute"
  },
  {
    id: "hf-blog",
    name: "Hugging Face",
    shortName: "HF",
    url: "https://huggingface.co/blog/feed.xml",
    siteUrl: "https://huggingface.co/blog",
    type: "rss",
    tier: 5,
    maxItems: 20,
    category: "opensource"
  },
  {
    id: "openai",
    name: "OpenAI News",
    shortName: "OPENAI",
    url: "https://openai.com/news/rss.xml",
    siteUrl: "https://openai.com/news/",
    type: "rss",
    tier: 4,
    maxItems: 16,
    category: "training"
  },
  {
    id: "deepmind",
    name: "Google DeepMind",
    shortName: "DM",
    url: "https://deepmind.google/blog/rss.xml",
    siteUrl: "https://deepmind.google/discover/blog/",
    type: "rss",
    tier: 4,
    maxItems: 16,
    category: "training"
  },
  {
    id: "cloudflare",
    name: "Cloudflare Blog",
    shortName: "CF",
    url: "https://blog.cloudflare.com/rss/",
    siteUrl: "https://blog.cloudflare.com/",
    type: "rss",
    tier: 4,
    maxItems: 30,
    category: "platform"
  },
  {
    id: "serve-the-home",
    name: "ServeTheHome",
    shortName: "STH",
    url: "https://www.servethehome.com/feed/",
    siteUrl: "https://www.servethehome.com/",
    type: "rss",
    tier: 4,
    maxItems: 18,
    category: "compute"
  },
  {
    id: "blocks-files",
    name: "Blocks & Files",
    shortName: "B&F",
    url: "https://blocksandfiles.com/feed/",
    siteUrl: "https://blocksandfiles.com/",
    type: "rss",
    tier: 5,
    maxItems: 20,
    category: "platform"
  },
  {
    id: "github-ai",
    name: "GitHub AI & ML",
    shortName: "GH",
    url: "https://github.blog/ai-and-ml/feed/",
    siteUrl: "https://github.blog/ai-and-ml/",
    type: "rss",
    tier: 3,
    maxItems: 16,
    category: "platform"
  },
  {
    id: "latent-space",
    name: "Latent Space",
    shortName: "LS",
    url: "https://www.latent.space/feed",
    siteUrl: "https://www.latent.space/",
    type: "rss",
    tier: 3,
    maxItems: 16,
    category: "inference"
  },
  {
    id: "arxiv-dc",
    name: "arXiv cs.DC",
    shortName: "ARXIV",
    url: "https://rss.arxiv.org/rss/cs.DC",
    siteUrl: "https://arxiv.org/list/cs.DC/recent",
    type: "atom",
    tier: 5,
    maxItems: 45,
    category: "research"
  },
  {
    id: "hn-ai-infra",
    name: "Hacker News",
    shortName: "HN",
    url: "https://hn.algolia.com/api/v1/search_by_date?query=AI%20infrastructure&tags=story&hitsPerPage=60",
    siteUrl: "https://news.ycombinator.com/",
    type: "hn",
    tier: 2,
    maxItems: 18,
    category: "platform",
    forceRelevant: true,
    usesPublisher: true
  },
  {
    id: "hn-serving",
    name: "Hacker News · Serving",
    shortName: "HN",
    url: "https://hn.algolia.com/api/v1/search_by_date?query=LLM%20inference&tags=story&hitsPerPage=60",
    siteUrl: "https://news.ycombinator.com/",
    type: "hn",
    tier: 2,
    maxItems: 18,
    category: "inference",
    forceRelevant: true,
    usesPublisher: true
  },
  {
    id: "google-news-infra",
    name: "Google News",
    shortName: "GN",
    url: "https://news.google.com/rss/search?q=%28%22AI%20infrastructure%22%20OR%20%22AI%20data%20center%22%20OR%20%22AI%20datacenter%22%20OR%20%22GPU%20cluster%22%20OR%20%22AI%20inference%22%20OR%20vLLM%20OR%20%22model%20serving%22%20OR%20HBM%29%20-stock%20-stocks%20-investing%20-shares%20-rating%20-watch%20when%3A3d&hl=en-US&gl=US&ceid=US%3Aen",
    siteUrl: "https://news.google.com/",
    type: "rss",
    tier: 3,
    maxItems: 60,
    category: "datacenter",
    usesPublisher: true
  }
];

function asArray(value) {
  if (Array.isArray(value)) return value;
  return value == null ? [] : [value];
}

function parseDate(raw) {
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function getAtomLink(entry) {
  const links = asArray(entry?.link);
  const alternate = links.find((link) => !link?.["@_rel"] || link?.["@_rel"] === "alternate") || links[0];
  return typeof alternate === "string" ? alternate : alternate?.["@_href"] || "";
}

function normalizeFeedItem(raw, source, format) {
  const isAtom = format === "atom";
  let title = normalizeWhitespace(xmlValue(isAtom ? raw?.title : raw?.title));
  const publisher = normalizeWhitespace(xmlValue(raw?.source));
  const publisherUrl = normalizeUrl(raw?.source?.["@_url"] || "");
  if (source.id === "google-news-infra" && publisher && title.endsWith(` - ${publisher}`)) {
    title = title.slice(0, -(publisher.length + 3)).trim();
  }
  const publisherShort = publisher
    ? publisher.replace(/[^a-z0-9]/gi, "").slice(0, 5).toUpperCase() ||
      [...publisher.replace(/\s+/g, "")].slice(0, 4).join("").toUpperCase()
    : source.shortName;
  const link = normalizeUrl(isAtom ? getAtomLink(raw) : xmlValue(raw?.link) || xmlValue(raw?.guid));
  const publishedRaw =
    xmlValue(isAtom ? raw?.published || raw?.updated : raw?.pubDate || raw?.published || raw?.["dc:date"] || raw?.date);
  const publishedAt = parseDate(publishedRaw);
  const description = xmlValue(
    isAtom ? raw?.summary || raw?.content : raw?.description || raw?.["content:encoded"] || raw?.summary
  );
  const summary =
    source.id === "google-news-infra" ? "" : formatExcerpt(description, 360);
  const image = extractImage(raw, source.siteUrl);

  if (!title || !link || !publishedAt) return null;
  return {
    title,
    url: link,
    publishedAt: publishedAt.toISOString(),
    summary,
    image,
    source: publisher || source.name,
    sourceId: source.id,
    sourceShort: publisherShort || source.shortName,
    publisherUrl,
    sourceTier: source.tier,
    sourceCategory: source.category,
    forceRelevant: source.forceRelevant || false,
    engagement: 0
  };
}

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 18000);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": USER_AGENT,
        Accept: options.accept || "application/rss+xml, application/atom+xml, application/xml, application/json, text/xml, */*",
        ...options.headers
      }
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchSourceText(source) {
  if (process.env.COLLECT_CACHE_DIR) {
    const cached = await readFile(path.join(process.env.COLLECT_CACHE_DIR, `${source.id}.txt`), "utf8");
    return cached.replace(/^\uFEFF/, "");
  }
  const response = await fetchWithTimeout(source.url);
  return response.text();
}

async function fetchFeedSource(source) {
  const startedAt = Date.now();
  try {
    const rawText = await fetchSourceText(source);
    let items;

    if (source.type === "hn") {
      let payload;
      try {
        payload = JSON.parse(rawText);
      } catch {
        throw new Error("response is not valid JSON");
      }
      items = asArray(payload?.hits)
        .map((hit) => {
          const publishedAt = hit.created_at_i ? new Date(hit.created_at_i * 1000) : parseDate(hit.created_at);
          const url = normalizeUrl(hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`);
          if (!hit.title || !url || !publishedAt) return null;
          return {
            title: normalizeWhitespace(hit.title),
            url,
            publishedAt: publishedAt.toISOString(),
            summary: hit.story_text
              ? formatExcerpt(hit.story_text, 520)
              : `Hacker News discussion · ${hit.points || 0} points · ${hit.num_comments || 0} comments`,
            image: "",
            source: source.name,
            sourceId: source.id,
            sourceShort: source.shortName,
            sourceTier: source.tier,
            sourceCategory: source.category,
            forceRelevant: true,
            engagement: Math.min(6, Math.log2((hit.points || 0) + (hit.num_comments || 0) + 2))
          };
        })
        .filter(Boolean);
    } else {
      const parsed = parser.parse(rawText);
      const format = parsed?.feed ? "atom" : "rss";
      const entries = format === "atom" ? asArray(parsed?.feed?.entry) : asArray(parsed?.rss?.channel?.item);
      if (!parsed?.feed && !parsed?.rss) {
        throw new Error("response is not an RSS/Atom feed");
      }
      if (!entries.length) {
        return {
          source,
          items: [],
          status: "empty",
          error: "",
          durationMs: Date.now() - startedAt
        };
      }
      items = entries
        .slice(0, source.maxItems)
        .map((entry) => normalizeFeedItem(entry, source, format))
        .filter(Boolean);
    }

    return {
      source,
      items,
      status: "ok",
      error: "",
      durationMs: Date.now() - startedAt
    };
  } catch (error) {
    return {
      source,
      items: [],
      status: "error",
      error: error?.name === "AbortError" ? "request timed out" : error.message,
      durationMs: Date.now() - startedAt
    };
  }
}

function prepareStory(item) {
  const relevance = relevanceScore(item.title, item.summary);
  const minimum = item.sourceId.startsWith("hn-") ? 6 : 6;
  if (relevance < minimum) return null;
  if (item.sourceId.startsWith("hn-") && relevanceScore(item.title, "") < 5) return null;

  const category = classifyStory(item.title, item.summary, item.sourceCategory);
  const recency = recencyBoost(item.publishedAt, NOW);
  if (recency < 0) return null;

  let publisherBonus = 0;
  if (item.publisherUrl) {
    try {
      const host = new URL(item.publisherUrl).hostname.replace(/^www\./, "");
      publisherBonus = [...PUBLISHER_BONUS.entries()].find(([domain]) => host === domain || host.endsWith(`.${domain}`))?.[1] || 0;
    } catch {
      publisherBonus = 0;
    }
  }
  const visualBonus = item.image ? 20 : 0;
  const score =
    Math.round((relevance + item.sourceTier + recency + (item.engagement || 0) + publisherBonus + visualBonus) * 10) / 10;
  return {
    title: item.title,
    url: item.url,
    publishedAt: item.publishedAt,
    summary: item.summary,
    image: item.image,
    source: item.source,
    sourceId: item.sourceId,
    sourceShort: item.sourceShort,
    category,
    categoryLabel: CATEGORY_META[category]?.label || "云与平台",
    relevance,
    score
  };
}

function dedupeStories(stories) {
  const byKey = new Map();
  for (const story of [...stories].sort((a, b) => b.score - a.score)) {
    const key = titleKey(story.title).slice(0, 86);
    const existing = byKey.get(key);
    if (!existing || story.score > existing.score) byKey.set(key, story);
  }
  return [...byKey.values()];
}

const TITLE_STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "has",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "to",
  "up",
  "with",
  "will",
  "its"
]);

function titleTokens(title) {
  return new Set(
    titleKey(title)
      .split(" ")
      .filter((token) => token.length > 1 && !TITLE_STOP_WORDS.has(token))
  );
}

function nearDuplicate(a, b) {
  if (a.category !== b.category) return false;
  const left = titleTokens(a.title);
  const right = titleTokens(b.title);
  if (left.size < 3 || right.size < 3) return false;
  let shared = 0;
  for (const token of left) if (right.has(token)) shared += 1;
  return shared >= 3 && shared / Math.min(left.size, right.size) >= 0.5;
}

function clusterStories(stories) {
  const clusters = [];
  for (const story of [...stories].sort((a, b) => b.score - a.score)) {
    if (!clusters.some((existing) => nearDuplicate(existing, story))) clusters.push(story);
  }
  return clusters;
}

function categoryBreakdown(stories) {
  const counts = new Map();
  for (const story of stories) counts.set(story.category, (counts.get(story.category) || 0) + 1);
  return [...counts.entries()]
    .map(([id, count]) => ({
      id,
      label: CATEGORY_META[id]?.label || id,
      count,
      share: stories.length ? Math.round((count / stories.length) * 100) : 0
    }))
    .sort((a, b) => b.count - a.count);
}

function storyId(url) {
  return createHash("sha1").update(url).digest("hex").slice(0, 12);
}

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function needsTranslation(text) {
  return /[A-Za-z]{3}/.test(text || "");
}

function cleanTranslation(text) {
  return normalizeWhitespace(text)
    .replace(/^["“”'‘’]+|["“”'‘’]+$/g, "")
    .replace(/^(显示|展示)\s*HN\s*[：:]/i, "Show HN：")
    .replace(/GPU\s*队列/gi, "GPU 集群")
    .replace(/法学硕士/g, "大语言模型")
    .replace(/(\d+(?:\.\d+)?)B\s*美元/g, (_, amount) => `${Number(amount) * 10} 亿美元`)
    .replace(/\u200b/g, "")
    .trim();
}

function packTranslationTexts(texts, maxItems = 8, maxChars = 1200) {
  const chunks = [];
  let current = [];
  let currentChars = 0;

  for (const text of texts) {
    const length = text.length + 32;
    if (current.length && (current.length >= maxItems || currentChars + length > maxChars)) {
      chunks.push(current);
      current = [];
      currentChars = 0;
    }
    current.push(text);
    currentChars += length;
  }
  if (current.length) chunks.push(current);
  return chunks;
}

function parseTranslationResponse(raw) {
  const payload = JSON.parse(raw);
  if (!Array.isArray(payload)) return [];
  return payload.map((row) => {
    if (Array.isArray(row)) return cleanTranslation(row[0]);
    return typeof row === "string" ? cleanTranslation(row) : "";
  });
}

async function requestTranslationChunk(chunk) {
  const url = new URL(TRANSLATE_ENDPOINT);
  for (const text of chunk) url.searchParams.append("q", text);

  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetchWithTimeout(url, {
        timeoutMs: 25000,
        accept: "application/json"
      });
      const translations = parseTranslationResponse(await response.text());
      if (translations.length !== chunk.length || translations.some((value) => !value)) {
        throw new Error(`translation count mismatch (${translations.length}/${chunk.length})`);
      }
      return translations;
    } catch (error) {
      lastError = error;
      if (attempt < 2) await wait(600 * (attempt + 1));
    }
  }
  throw lastError;
}

async function translateTexts(texts) {
  const unique = [...new Set(texts.map((text) => normalizeWhitespace(text)).filter(needsTranslation))];
  const translated = new Map();

  for (const chunk of packTranslationTexts(unique)) {
    try {
      const values = await requestTranslationChunk(chunk);
      chunk.forEach((text, index) => translated.set(text, values[index]));
    } catch (error) {
      console.warn(`[translate] Batch failed (${error.message}); retrying individually.`);
      for (const text of chunk) {
        try {
          const [value] = await requestTranslationChunk([text]);
          translated.set(text, value);
        } catch (singleError) {
          console.warn(`[translate] Skipped one item: ${singleError.message}`);
        }
        await wait(180);
      }
    }
    await wait(220);
  }
  return translated;
}

function chineseEventTitle(titleZh) {
  return titleZh.replace(/[。.!！?？；;：:\s]+$/g, "");
}

function fallbackChineseSummary(story, titleZh) {
  return `据${story.source}报道，${chineseEventTitle(titleZh)}。该动态属于「${story.categoryLabel}」方向，${story.lens}`;
}

async function enrichStoriesWithChinese(payload, previousPayload) {
  const previousById = new Map((previousPayload?.stories || []).map((story) => [story.id, story]));
  const storyItems = payload.stories;
  const pending = storyItems.filter((story) => {
    const previous = previousById.get(story.id);
    return previous?.translationVersion !== TRANSLATION_VERSION || !previous?.titleZh || !previous?.summaryZh;
  });

  const texts = [];
  for (const story of pending) {
    texts.push(story.title);
    if (story.summary && story.summary.length >= 45 && !/^Hacker News discussion/i.test(story.summary)) {
      texts.push(story.summary.slice(0, 520));
    }
  }
  const translations = await translateTexts(texts);

  for (const story of storyItems) {
    const cached = previousById.get(story.id);
    const previous = cached?.translationVersion === TRANSLATION_VERSION ? cached : null;
    const titleZh = cleanTranslation(previous?.titleZh || translations.get(normalizeWhitespace(story.title)) || story.title);
    const translatedSummary = story.summary && story.summary.length >= 45
      ? translations.get(normalizeWhitespace(story.summary.slice(0, 520)))
      : "";
    const summaryZh = cleanTranslation(
      previous?.summaryZh ||
      (translatedSummary ? truncate(translatedSummary, 280) : fallbackChineseSummary(story, titleZh))
    );
    const eventZh = chineseEventTitle(titleZh);

    story.titleZh = titleZh;
    story.summaryZh = summaryZh;
    story.keyPointsZh = [
      `核心动态：${eventZh}。`,
      `影响判断：${story.lens}`
    ];
    story.translationVersion = TRANSLATION_VERSION;
  }
}

export function buildNewsPayload(results) {
  const sourceStats = results.map(({ source, items, status, error, durationMs }) => ({
    id: source.id,
    name: source.name,
    shortName: source.shortName,
    siteUrl: source.siteUrl,
    status,
    fetched: items.length,
    error: error || undefined,
    durationMs
  }));

  const allStories = results.flatMap((result) => result.items.map(prepareStory).filter(Boolean));
  const stories = clusterStories(dedupeStories(allStories))
    .sort((a, b) => b.score - a.score || new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, MAX_STORIES);

  if (stories.length < 5) {
    throw new Error(`Only ${stories.length} relevant stories were collected; keeping the previous snapshot.`);
  }

  const latestPublished = stories.reduce(
    (latest, story) => (new Date(story.publishedAt) > new Date(latest) ? story.publishedAt : latest),
    stories[0].publishedAt
  );

  return {
    version: 3,
    generatedAt: NOW.toISOString(),
    latestPublishedAt: latestPublished,
    siteUrl: SITE_URL,
    stats: {
      stories: stories.length,
      sourcesMonitored: sourceStats.length,
      sourcesOnline: sourceStats.filter((source) => source.status !== "error").length,
      fresh24h: stories.filter((story) => NOW - new Date(story.publishedAt) <= 36e5 * 24).length,
      latestPublishedAt: latestPublished
    },
    categories: categoryBreakdown(stories),
    sources: sourceStats,
    stories: stories.map((story) => ({
      ...story,
      id: storyId(story.url),
      lens: CATEGORY_META[story.category]?.lens || ""
    }))
  };
}

function renderRss(payload) {
  const items = payload.stories
    .slice(0, 30)
    .map(
      (story) => `    <item>
      <title>${escapeXml(story.titleZh || story.title)}</title>
      <link>${escapeXml(`${payload.siteUrl}/#story-${story.id}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${payload.siteUrl}/#story-${story.id}`)}</guid>
      <pubDate>${new Date(story.publishedAt).toUTCString()}</pubDate>
      <category>${escapeXml(story.categoryLabel)}</category>
      <source url="${escapeXml(payload.sources.find((source) => source.id === story.sourceId)?.siteUrl || payload.siteUrl)}">${escapeXml(story.source)}</source>
      <description>${escapeXml(story.summaryZh || story.summary || story.lens || story.title)}</description>
    </item>`
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>AI Infra Daily · 基础设施日报</title>
    <link>${payload.siteUrl}</link>
    <atom:link href="${payload.siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
    <description>每日自动整理的 AI 基础设施、算力、推理、训练与数据中心新闻。</description>
    <language>zh-CN</language>
    <lastBuildDate>${new Date(payload.generatedAt).toUTCString()}</lastBuildDate>
    <ttl>60</ttl>
${items}
  </channel>
</rss>
`;
}

function renderSitemap(payload) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${payload.siteUrl}/</loc>
    <lastmod>${payload.generatedAt.slice(0, 10)}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
}

async function main() {
  console.log(`[collect] Fetching ${SOURCES.length} sources at ${NOW.toISOString()}`);
  const results = await Promise.all(SOURCES.map(fetchFeedSource));

  for (const result of results) {
    const label =
      result.status === "ok"
        ? `${result.items.length} items`
        : result.status === "empty"
          ? "reachable, currently empty"
          : `FAILED: ${result.error}`;
    console.log(`  ${result.source.id.padEnd(18)} ${label} (${result.durationMs}ms)`);
  }

  const payload = buildNewsPayload(results);
  let previousPayload = null;
  try {
    previousPayload = JSON.parse(await readFile(path.join(OUTPUT_DIR, "news.json"), "utf8"));
  } catch {
    previousPayload = null;
  }
  await enrichStoriesWithChinese(payload, previousPayload);
  await mkdir(OUTPUT_DIR, { recursive: true });
  await writeFile(path.join(OUTPUT_DIR, "news.json"), `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  await writeFile(path.join(ROOT, "feed.xml"), renderRss(payload), "utf8");
  await writeFile(path.join(ROOT, "sitemap.xml"), renderSitemap(payload), "utf8");

  console.log(
    `[collect] Saved ${payload.stats.stories} stories from ${payload.stats.sourcesOnline}/${payload.stats.sourcesMonitored} online sources.`
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch(async (error) => {
    console.error(`[collect] ${error.stack || error.message}`);
    try {
      const existing = JSON.parse(await readFile(path.join(OUTPUT_DIR, "news.json"), "utf8"));
      console.error(`[collect] Previous snapshot remains available (${existing.generatedAt}).`);
    } catch {
      console.error("[collect] No previous snapshot was found.");
    }
    process.exitCode = 1;
  });
}
