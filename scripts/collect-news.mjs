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
const TRANSLATION_VERSION = 6;
const BROWSER_USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const SOURCE_LIMITS = new Map([
  ["github-releases", 5],
  ["google-news-tech", 6],
  ["arxiv-infra", 18],
  ["hn-serving", 7],
  ["hn-training", 4]
]);
const CATEGORY_LIMITS = new Map([
  ["inference", 18],
  ["research", 12],
  ["compute", 10],
  ["opensource", 8],
  ["training", 8],
  ["datacenter", 7],
  ["platform", 7],
  ["industry", 6]
]);
const PUBLISHER_BONUS = new Map([
  ["pytorch.org", 12],
  ["anyscale.com", 12],
  ["mlcommons.org", 12],
  ["engineering.fb.com", 12],
  ["netflixtechblog.com", 11],
  ["research.google", 12],
  ["opensource.googleblog.com", 12],
  ["developer.nvidia.com", 11],
  ["nvidia.com", 9],
  ["arxiv.org", 12],
  ["github.com", 8],
  ["github.blog", 8],
  ["huggingface.co", 8],
  ["cloudflare.com", 7],
  ["semianalysis.com", 7],
  ["nextplatform.com", 6],
  ["servethehome.com", 5],
  ["blocksandfiles.com", 4],
  ["openai.com", 5],
  ["deepmind.google", 5],
  ["aws.amazon.com", 5],
  ["semiengineering.com", 6],
  ["ieee.org", 6],
  ["hpcwire.com", 5],
  ["reuters.com", 2],
  ["bloomberg.com", 2],
  ["theregister.com", 3],
  ["arstechnica.com", 4],
  ["tomshardware.com", 3],
  ["qbitai.com", 6],
  ["aiera.com.cn", 6],
  ["infoq.cn", 6],
  ["leiphone.com", 5],
  ["oschina.net", 5],
  ["ithome.com", 4]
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
    id: "nvidia-dev",
    name: "NVIDIA Technical Blog",
    shortName: "NVDEV",
    url: "https://developer.nvidia.com/blog/feed/",
    siteUrl: "https://developer.nvidia.com/blog/",
    type: "rss",
    tier: 9,
    maxItems: 28,
    category: "compute"
  },
  {
    id: "pytorch",
    name: "PyTorch Blog",
    shortName: "PT",
    url: "https://pytorch.org/blog/feed/",
    siteUrl: "https://pytorch.org/blog/",
    type: "rss",
    tier: 9,
    maxItems: 24,
    category: "training"
  },
  {
    id: "mlcommons",
    name: "MLCommons",
    shortName: "MLC",
    url: "https://mlcommons.org/feed/",
    siteUrl: "https://mlcommons.org/",
    type: "rss",
    tier: 8,
    maxItems: 15,
    category: "research"
  },
  {
    id: "meta-engineering",
    name: "Engineering at Meta",
    shortName: "META",
    url: "https://engineering.fb.com/feed/",
    siteUrl: "https://engineering.fb.com/",
    type: "rss",
    tier: 8,
    maxItems: 28,
    category: "platform"
  },
  {
    id: "netflix-tech",
    name: "Netflix Tech Blog",
    shortName: "NFLX",
    url: "https://netflixtechblog.com/feed",
    siteUrl: "https://netflixtechblog.com/",
    type: "rss",
    tier: 8,
    maxItems: 22,
    category: "inference"
  },
  {
    id: "aws-ml",
    name: "AWS ML Blog",
    shortName: "AWS",
    url: "https://aws.amazon.com/blogs/machine-learning/feed/",
    siteUrl: "https://aws.amazon.com/blogs/machine-learning/",
    type: "rss",
    tier: 5,
    maxItems: 30,
    category: "platform"
  },
  {
    id: "google-research",
    name: "Google Research",
    shortName: "GR",
    url: "https://research.google/blog/rss/",
    siteUrl: "https://research.google/blog/",
    type: "rss",
    tier: 8,
    maxItems: 24,
    category: "research"
  },
  {
    id: "jax",
    name: "Google OSS · JAX",
    shortName: "JAX",
    url: "https://opensource.googleblog.com/feeds/posts/default/-/JAX?alt=rss",
    siteUrl: "https://opensource.googleblog.com/search/label/JAX",
    type: "rss",
    tier: 9,
    maxItems: 18,
    category: "training"
  },
  {
    id: "next-platform",
    name: "The Next Platform",
    shortName: "NEXT",
    url: "https://www.nextplatform.com/feed/",
    siteUrl: "https://www.nextplatform.com/",
    type: "rss",
    tier: 7,
    maxItems: 20,
    category: "compute"
  },
  {
    id: "semianalysis",
    name: "SemiAnalysis",
    shortName: "SEMI",
    url: "https://semianalysis.com/feed/",
    siteUrl: "https://semianalysis.com/",
    type: "rss",
    tier: 7,
    maxItems: 14,
    category: "compute"
  },
  {
    id: "serve-the-home",
    name: "ServeTheHome",
    shortName: "STH",
    url: "https://www.servethehome.com/feed/",
    siteUrl: "https://www.servethehome.com/",
    type: "rss",
    tier: 5,
    maxItems: 14,
    category: "compute"
  },
  {
    id: "hf-blog",
    name: "Hugging Face",
    shortName: "HF",
    url: "https://huggingface.co/blog/feed.xml",
    siteUrl: "https://huggingface.co/blog",
    type: "rss",
    tier: 7,
    maxItems: 24,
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
    maxItems: 14,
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
    maxItems: 14,
    category: "research"
  },
  {
    id: "cloudflare",
    name: "Cloudflare Blog",
    shortName: "CF",
    url: "https://blog.cloudflare.com/rss/",
    siteUrl: "https://blog.cloudflare.com/",
    type: "rss",
    tier: 6,
    maxItems: 30,
    category: "platform"
  },
  {
    id: "github-ai",
    name: "GitHub AI & ML",
    shortName: "GH",
    url: "https://github.blog/ai-and-ml/feed/",
    siteUrl: "https://github.blog/ai-and-ml/",
    type: "rss",
    tier: 6,
    maxItems: 18,
    category: "platform"
  },
  {
    id: "latent-space",
    name: "Latent Space",
    shortName: "LS",
    url: "https://www.latent.space/feed",
    siteUrl: "https://www.latent.space/",
    type: "rss",
    tier: 5,
    maxItems: 18,
    category: "inference"
  },
  {
    id: "arxiv-infra",
    name: "arXiv Systems",
    shortName: "ARXIV",
    url: "https://export.arxiv.org/api/query?search_query=((cat%3Acs.DC%20OR%20cat%3Acs.OS%20OR%20cat%3Acs.PF)%20AND%20(all%3A%22LLM%22%20OR%20all%3A%22GPU%22%20OR%20all%3A%22model%20serving%22%20OR%20all%3A%22distributed%20training%22%20OR%20all%3A%22CUDA%22%20OR%20all%3A%22KV%20cache%22))%20OR%20(cat%3Acs.LG%20AND%20(all%3A%22LLM%20serving%22%20OR%20all%3A%22LLM%20inference%22%20OR%20all%3A%22KV%20cache%22%20OR%20all%3A%22distributed%20training%22%20OR%20all%3A%22inference%20engine%22))&start=0&max_results=35&sortBy=submittedDate&sortOrder=descending",
    siteUrl: "https://arxiv.org/list/cs.DC/recent",
    type: "atom",
    tier: 10,
    maxItems: 35,
    category: "research"
  },
  {
    id: "github-releases",
    name: "GitHub Releases",
    shortName: "REL",
    siteUrl: "https://github.com/",
    type: "releases",
    tier: 10,
    maxItems: 4,
    category: "opensource",
    repos: [
      { name: "vLLM", shortName: "VLLM", slug: "vllm", url: "https://github.com/vllm-project/vllm/releases.atom" },
      { name: "SGLang", shortName: "SGL", slug: "sglang", url: "https://github.com/sgl-project/sglang/releases.atom" },
      { name: "FlashAttention", shortName: "FA", slug: "flash-attention", url: "https://github.com/Dao-AILab/flash-attention/releases.atom" },
      { name: "Triton", shortName: "TRITON", slug: "triton", url: "https://github.com/triton-lang/triton/releases.atom" },
      { name: "TensorRT-LLM", shortName: "TRTLLM", slug: "tensorrt-llm", url: "https://github.com/NVIDIA/TensorRT-LLM/releases.atom" },
      { name: "Ray", shortName: "RAYREL", slug: "ray", url: "https://github.com/ray-project/ray/releases.atom" },
      { name: "llama.cpp", shortName: "LLCPP", slug: "llama-cpp", url: "https://github.com/ggml-org/llama.cpp/releases.atom" }
    ]
  },
  {
    id: "hn-serving",
    name: "Hacker News · Inference",
    shortName: "HN",
    url: "https://hn.algolia.com/api/v1/search_by_date?query=LLM%20inference&tags=story&hitsPerPage=60",
    siteUrl: "https://news.ycombinator.com/",
    type: "hn",
    tier: 3,
    maxItems: 18,
    category: "inference",
    forceRelevant: true,
    usesPublisher: true
  },
  {
    id: "hn-training",
    name: "Hacker News · Training",
    shortName: "HN",
    url: "https://hn.algolia.com/api/v1/search_by_date?query=distributed%20training%20GPU&tags=story&hitsPerPage=60",
    siteUrl: "https://news.ycombinator.com/",
    type: "hn",
    tier: 3,
    maxItems: 14,
    category: "training",
    forceRelevant: true,
    usesPublisher: true
  },
  {
    id: "google-news-tech",
    name: "Google News · Engineering",
    shortName: "GNT",
    url: "https://news.google.com/rss/search?q=(%22vLLM%22%20OR%20%22SGLang%22%20OR%20%22TensorRT-LLM%22%20OR%20%22FlashAttention%22%20OR%20%22CUDA%20kernel%22%20OR%20%22KV%20cache%22%20OR%20%22LLM%20inference%22%20OR%20%22distributed%20training%22%20OR%20%22NCCL%22%20OR%20%22RDMA%22%20OR%20%22GPU%20cluster%22%20OR%20%22GPU%20scheduling%22%20OR%20%22HBM4E%22)%20-stock%20-stocks%20-funding%20-raises%20-investment%20-investors%20-shares%20-IPO%20-revenue%20-valuation%20-market%20-deal%20-contract%20-permits%20-tariff%20-policy%20-war%20when%3A7d&hl=en-US&gl=US&ceid=US%3Aen",
    siteUrl: "https://news.google.com/",
    type: "rss",
    tier: 3,
    maxItems: 55,
    category: "platform",
    usesPublisher: true
  },
  {
    id: "aiera",
    name: "新智元",
    shortName: "XZY",
    url: "https://www.aiera.com.cn/feed",
    siteUrl: "https://www.aiera.com.cn/",
    type: "rss",
    tier: 5,
    maxItems: 35,
    category: "research"
  },
  {
    id: "qbitai",
    name: "量子位",
    shortName: "QBIT",
    url: "https://www.qbitai.com/feed",
    siteUrl: "https://www.qbitai.com/",
    type: "rss",
    tier: 5,
    maxItems: 30,
    category: "inference"
  },
  {
    id: "infoq-cn",
    name: "InfoQ 中文",
    shortName: "INFOQ",
    url: "https://www.infoq.cn/feed",
    siteUrl: "https://www.infoq.cn/",
    type: "rss",
    tier: 7,
    maxItems: 35,
    category: "platform"
  },
  {
    id: "leiphone",
    name: "雷锋网",
    shortName: "LP",
    url: "https://www.leiphone.com/feed",
    siteUrl: "https://www.leiphone.com/",
    type: "rss",
    tier: 4,
    maxItems: 35,
    category: "industry",
    userAgent: BROWSER_USER_AGENT
  },
  {
    id: "oschina",
    name: "OSCHINA",
    shortName: "OSC",
    url: "https://www.oschina.net/news/rss",
    siteUrl: "https://www.oschina.net/",
    type: "rss",
    tier: 4,
    maxItems: 40,
    category: "opensource"
  },
  {
    id: "ithome",
    name: "IT之家",
    shortName: "ITHOME",
    url: "https://www.ithome.com/rss/",
    siteUrl: "https://www.ithome.com/",
    type: "rss",
    tier: 3,
    maxItems: 45,
    category: "compute"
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
  if (source.id === "google-news-tech" && publisher && title.endsWith(` - ${publisher}`)) {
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
    source.id === "google-news-tech" ? "" : formatExcerpt(description, 360);
  const image = source.type === "releases" ? "" : extractImage(raw, source.siteUrl);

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

async function fetchSourceText(source, { url = source.url, cacheKey = source.id } = {}) {
  if (process.env.COLLECT_CACHE_DIR) {
    const cached = await readFile(path.join(process.env.COLLECT_CACHE_DIR, `${cacheKey}.txt`), "utf8");
    return cached.replace(/^\uFEFF/, "");
  }
  const response = await fetchWithTimeout(
    url,
    source.userAgent ? { headers: { "User-Agent": source.userAgent } } : {}
  );
  return response.text();
}

function parseFeedXml(rawText) {
  const parsed = parser.parse(rawText);
  const format = parsed?.feed ? "atom" : "rss";
  const entries = format === "atom" ? asArray(parsed?.feed?.entry) : asArray(parsed?.rss?.channel?.item);
  if (!parsed?.feed && !parsed?.rss) throw new Error("response is not an RSS/Atom feed");
  return { format, entries };
}

async function fetchFeedSource(source) {
  const startedAt = Date.now();
  try {
    const rawText = source.type === "releases" ? "" : await fetchSourceText(source);
    let items;

    if (source.type === "releases") {
      const groups = await Promise.all(
        source.repos.map(async (repo) => {
          try {
            const raw = await fetchSourceText(source, {
              url: repo.url,
              cacheKey: `${source.id}-${repo.slug}`
            });
            const { format, entries } = parseFeedXml(raw);
            const repoSource = {
              ...source,
              name: repo.name,
              shortName: repo.shortName,
              siteUrl: repo.url.replace(/\/releases\.atom$/, "")
            };
            return entries
              .slice(0, source.maxItems)
              .map((entry) => {
                const releaseTitle = normalizeWhitespace(xmlValue(entry?.title));
                if (repo.slug === "llama-cpp" && /^b\d+$/i.test(releaseTitle)) return null;
                return normalizeFeedItem(
                  {
                    ...entry,
                    title: `${repo.name} ${releaseTitle}`
                  },
                  repoSource,
                  format
                );
              })
              .filter(Boolean);
          } catch (error) {
            console.warn(`[collect] Release feed ${repo.name} failed: ${error.message}`);
            return [];
          }
        })
      );
      items = groups.flat();
      if (!items.length) throw new Error("all release feeds failed or were empty");
    } else if (source.type === "hn") {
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
      const { format, entries } = parseFeedXml(rawText);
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

function formatLabelFor(item, category) {
  const title = normalizeWhitespace(item.title).toLowerCase();
  if (item.sourceId === "github-releases") return "版本发布";
  if (item.sourceId === "arxiv-infra") return "论文";
  if (title.startsWith("show hn")) return "开源项目";
  if (/\b(deep dive|from scratch|how we|tutorial|guide|lessons learned|case study|under the hood)\b/.test(title)) return "工程实践";
  if (/\b(benchmark|benchmarks|mlperf|evaluation|ablation|reproduc)\b/.test(title)) return "基准测试";
  if (/(基准测试|性能评测|实测|对比测试|消融实验)/.test(item.title)) return "基准测试";
  if (/(深度解析|实战|从零|教程|指南|复盘|架构设计|性能优化|避坑)/.test(item.title)) return "工程实践";
  if (/(版本发布|正式发布|新版本|版本更新)/.test(item.title)) return "版本发布";
  if (/(开源项目|开源实现|已开源|正式开源)/.test(item.title)) return "开源项目";
  if (category === "research") return "论文";
  return "";
}

const AI_CONTEXT_PATTERN =
  /\b(ai|ml|llm|llms|genai|generative ai|machine learning|deep learning|neural|transformer|diffusion|embedding|agent|foundation model|language model|inference|training|fine-tun\w*|quantiz\w*|vllm|sglang|tensorrt|triton|cuda|rocm|gpu|hbm|nvlink|flashattention|kv cache|prefill|decode|mixture of experts|moe|pytorch|jax)\b/i;

const ZH_AI_CONTEXT_PATTERN =
  /(人工智能|大模型|机器学习|深度学习|神经网络|生成式|多模态|智能体|模型|推理|训练|微调|量化|蒸馏|算力|显卡|加速卡|芯片|显存|缓存|并行|算子|内核|编译器|调度|部署|服务化|吞吐|延迟|框架|开源|昇腾|寒武纪|海光|摩尔线程|壁仞|燧原|昆仑芯)/i;

const TITLE_INFRA_PATTERN =
  /\b(ai|ml|llm|llms|genai|generative ai|machine learning|deep learning|neural|transformer|diffusion|embedding|agent|inference|serving|training|fine-tun\w*|quantiz\w*|vllm|sglang|tensorrt|triton|cuda|rocm|gpu|kernel|hbm|nvlink|flashattention|kv cache|prefill|decode|moe|mixture of experts|pytorch|jax|nccl|rdma|model serving|distributed)\b/i;

const ZH_TITLE_INFRA_PATTERN =
  /(AI|大模型|人工智能|机器学习|深度学习|模型|推理|训练|微调|量化|蒸馏|算力|显卡|加速卡|芯片|显存|缓存|算子|内核|编译器|昇腾|寒武纪|海光|摩尔线程|壁仞|燧原|昆仑芯|并行|集群|调度|部署|框架|开源|智能体|多模态)/i;

const STRONG_INFRA_PATTERN =
  /\b(inference|model serving|serving engine|decode|prefill|kv cache|vllm|sglang|tensorrt|gpu|cuda|rocm|triton|kernel|hbm|nvlink|flashattention|distributed training|training cluster|checkpoint|fsdp|deepspeed|megatron|nccl|rdma|roce|infiniband|gpu cluster|lustre|distributed filesystem|object storage|mlperf|kubernetes|gpu scheduling|profiling|reinforcement learning|agentic rl|evaluation|benchmark|compiler|quantization|mixture of experts|moe)\b/i;

const ZH_STRONG_INFRA_PATTERN =
  /(推理框架|推理引擎|推理服务|模型路由|投机解码|连续批处理|KV\s*缓存|显存缓存|显存优化|显存带宽|显存占用|算子融合|算子优化|集合通信|通信算子|分布式训练|并行训练|张量并行|流水并行|专家并行|数据并行|上下文并行|梯度检查点|断点续训|集群网络|智算集群|算力集群|算力调度|GPU\s*调度|分布式存储|对象存储|模型压缩|模型蒸馏|量化|混合专家|稀疏计算|编译器|计算图|自动调优|性能调优|性能剖析|性能优化|基准测试|消融实验|可复现|技术报告|算子|内核|昇腾|寒武纪|海光|摩尔线程|壁仞|燧原|昆仑芯|高带宽内存|国产算力|国产芯片|Token\s*(预算|治理|成本)|吞吐|首\s*Token\s*延迟|尾延迟|长上下文)/i;

const SOURCE_CAN_SUPPLY_CONTEXT = new Set([
  "nvidia-dev",
  "pytorch",
  "anyscale",
  "mlcommons",
  "meta-engineering",
  "netflix-tech",
  "aws-ml",
  "google-research",
  "jax",
  "hf-blog",
  "openai",
  "deepmind",
  "cloudflare",
  "github-ai",
  "latent-space",
  "arxiv-infra",
  "github-releases",
  "hn-serving",
  "hn-training",
  "aiera",
  "qbitai",
  "infoq-cn",
  "leiphone",
  "oschina",
  "ithome"
]);

function prepareStory(item) {
  const relevance = relevanceScore(item.title, item.summary);
  const minimum = item.sourceId === "google-news-tech" ? 10 : item.sourceId.startsWith("hn-") ? 7 : 8;
  if (relevance < minimum) return null;
  if (item.sourceId.startsWith("hn-") && relevanceScore(item.title, "") < 5) return null;
  const combinedText = `${item.title} ${item.summary}`;
  if (!AI_CONTEXT_PATTERN.test(combinedText) && !ZH_AI_CONTEXT_PATTERN.test(combinedText)) return null;
  if (!STRONG_INFRA_PATTERN.test(combinedText) && !ZH_STRONG_INFRA_PATTERN.test(combinedText)) return null;
  if (
    !SOURCE_CAN_SUPPLY_CONTEXT.has(item.sourceId) &&
    !TITLE_INFRA_PATTERN.test(item.title) &&
    !ZH_TITLE_INFRA_PATTERN.test(item.title)
  ) {
    return null;
  }

  const category = classifyStory(item.title, item.summary, item.sourceCategory);
  const rawPublishedAt = new Date(item.publishedAt);
  const publishedAt = rawPublishedAt > new Date(NOW.getTime() + 5 * 60e3) ? NOW.toISOString() : rawPublishedAt.toISOString();
  const recency = recencyBoost(publishedAt, NOW);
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
  const visualBonus = item.image && item.sourceId !== "github-releases" ? 20 : 0;
  const score =
    Math.round((relevance + item.sourceTier + recency + (item.engagement || 0) + publisherBonus + visualBonus) * 10) / 10;
  return {
    title: item.title,
    url: item.url,
    publishedAt,
    summary: item.summary,
    image: item.image,
    source: item.source,
    sourceId: item.sourceId,
    sourceShort: item.sourceShort,
    category,
    categoryLabel: CATEGORY_META[category]?.label || "平台工程",
    formatLabel: formatLabelFor(item, category),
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
      .replace(/\bv(?=\d)/g, "")
      .split(" ")
      .filter((token) => (token.length > 1 || /^\d$/.test(token)) && !TITLE_STOP_WORDS.has(token))
  );
}

function nearDuplicate(a, b) {
  const left = titleTokens(a.title);
  const right = titleTokens(b.title);
  if (left.size < 3 || right.size < 3) return false;
  let shared = 0;
  for (const token of left) if (right.has(token)) shared += 1;
  if (a.category !== b.category && Math.min(left.size, right.size) > 4) return false;
  return shared >= 3 && shared / Math.min(left.size, right.size) >= 0.5;
}

function clusterStories(stories) {
  const clusters = [];
  for (const story of [...stories].sort((a, b) => b.score - a.score)) {
    if (!clusters.some((existing) => nearDuplicate(existing, story))) clusters.push(story);
  }
  return clusters;
}

function selectStories(stories) {
  const sourceCounts = new Map();
  const categoryCounts = new Map();
  const selected = [];

  for (const story of stories) {
    const sourceCount = sourceCounts.get(story.sourceId) || 0;
    const categoryCount = categoryCounts.get(story.category) || 0;
    if (sourceCount >= (SOURCE_LIMITS.get(story.sourceId) ?? MAX_STORIES)) continue;
    if (categoryCount >= (CATEGORY_LIMITS.get(story.category) ?? MAX_STORIES)) continue;
    selected.push(story);
    sourceCounts.set(story.sourceId, sourceCount + 1);
    categoryCounts.set(story.category, categoryCount + 1);
    if (selected.length >= MAX_STORIES) break;
  }
  return selected;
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

const CJK_PATTERN = /[\u3400-\u9fff]/;

function needsTranslation(text) {
  return /[A-Za-z]{3}/.test(text || "") && !CJK_PATTERN.test(text || "");
}

function hasSubstantiveSummary(text) {
  const clean = normalizeWhitespace(text);
  if (!clean || /^Hacker News discussion/i.test(clean)) return false;
  return CJK_PATTERN.test(clean) ? clean.length >= 24 : clean.length >= 45;
}

function cleanTranslation(text) {
  return normalizeWhitespace(text)
    .replace(/^["“”'‘’]+|["“”'‘’]+$/g, "")
    .replace(/^(显示|展示)\s*HN\s*[：:]/i, "Show HN：")
    .replace(/GPU\s*队列/gi, "GPU 集群")
    .replace(/法学硕士/g, "大语言模型")
    .replace(/大型语言模型/g, "大语言模型")
    .replace(/多模式/g, "多模态")
    .replace(/令牌/g, "Token")
    .replace(/骆驼\s*\.?\s*cpp/gi, "llama.cpp")
    .replace(/原型-v/gi, "proto-v")
    .replace(/大语言模型培训/g, "大语言模型训练")
    .replace(/LLM\s*培训/g, "LLM 训练")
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
  return `据${story.source}介绍，${chineseEventTitle(titleZh)}。从工程视角看，${story.lens}`;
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
    const sourceSummary = story.summary?.slice(0, 520) || "";
    if (hasSubstantiveSummary(sourceSummary) && needsTranslation(sourceSummary)) {
      texts.push(sourceSummary);
    }
  }
  const translations = await translateTexts(texts);

  for (const story of storyItems) {
    const cached = previousById.get(story.id);
    const previous = cached?.translationVersion === TRANSLATION_VERSION ? cached : null;
    const titleZh = cleanTranslation(previous?.titleZh || translations.get(normalizeWhitespace(story.title)) || story.title);
    const sourceSummary = story.summary?.slice(0, 520) || "";
    const localizedSummary = hasSubstantiveSummary(sourceSummary)
      ? CJK_PATTERN.test(sourceSummary)
        ? sourceSummary
        : translations.get(normalizeWhitespace(sourceSummary)) || ""
      : "";
    const summaryZh = cleanTranslation(
      previous?.summaryZh ||
      (localizedSummary ? truncate(localizedSummary, 280) : fallbackChineseSummary(story, titleZh))
    );
    const eventZh = chineseEventTitle(titleZh);

    story.titleZh = titleZh;
    story.summaryZh = summaryZh;
    story.keyPointsZh = [
      `核心动态：${eventZh}。`,
      `技术看点：${story.lens}`,
      `工程问题：${story.questionZh || "这项改动在你的负载、硬件与 SLA 下是否仍然成立？"}`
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
  const stories = selectStories(
    clusterStories(dedupeStories(allStories)).sort(
      (a, b) => b.score - a.score || new Date(b.publishedAt) - new Date(a.publishedAt)
    )
  );

  if (stories.length < 5) {
    throw new Error(`Only ${stories.length} relevant stories were collected; keeping the previous snapshot.`);
  }

  const latestPublished = stories.reduce(
    (latest, story) => (new Date(story.publishedAt) > new Date(latest) ? story.publishedAt : latest),
    stories[0].publishedAt
  );

  return {
    version: 6,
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
      lens: CATEGORY_META[story.category]?.lens || "",
      questionZh: CATEGORY_META[story.category]?.question || ""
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
    <title>AI Infra Daily · 工程与学习日报</title>
    <link>${payload.siteUrl}</link>
    <atom:link href="${payload.siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
    <description>面向 AI Infra 工程师的每日中文技术解读：系统论文、开源版本、内核与推理优化、训练集群、网络存储和平台工程。</description>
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
