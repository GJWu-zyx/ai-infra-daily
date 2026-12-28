const CATEGORY_RULES = [
  {
    id: "inference",
    label: "推理与服务",
    keywords: [
      "inference",
      "serving",
      "serve",
      "vllm",
      "sglang",
      "tensorrt",
      "triton",
      "kv cache",
      "speculative decoding",
      "quantization",
      "throughput",
      "latency",
      "tokens per second",
      "token/s",
      "ollama",
      "llama.cpp",
      "model serving",
      "batch inference",
      "disaggregated",
      "prefill",
      "decode"
    ],
    lens: "模型服务效率、延迟与单位推理成本正在被重新定义。"
  },
  {
    id: "training",
    label: "训练与模型",
    keywords: [
      "training",
      "pre-training",
      "pretraining",
      "post-training",
      "fine-tuning",
      "finetuning",
      "reinforcement learning",
      "rlhf",
      "checkpoint",
      "gradient",
      "optimizer",
      "distributed training",
      "parallelism",
      "data mixture",
      "synthetic data",
      "foundation model",
      "frontier model"
    ],
    lens: "训练方法、模型规模与数据管线决定下一轮算力需求。"
  },
  {
    id: "compute",
    label: "芯片与算力",
    keywords: [
      "gpu",
      "accelerator",
      "chip",
      "semiconductor",
      "cuda",
      "rocm",
      "hbm",
      "nvlink",
      "tpu",
      "trainium",
      "inferentia",
      "blackwell",
      "hopper",
      "rubin",
      "mi300",
      "mi325",
      "mi350",
      "mi400",
      "wafer",
      "foundry",
      "memory bandwidth",
      "processor",
      "silicon",
      "rack-scale"
    ],
    lens: "加速器供给、内存带宽与互连能力仍是算力扩张的硬约束。"
  },
  {
    id: "datacenter",
    label: "数据中心",
    keywords: [
      "data center",
      "datacenter",
      "data centre",
      "datacentre",
      "power",
      "energy",
      "electricity",
      "grid",
      "gigawatt",
      "megawatt",
      "cooling",
      "liquid cooling",
      "immersion",
      "facility",
      "campus",
      "water",
      "ethernet",
      "infiniBand",
      "interconnect",
      "network fabric",
      "substation",
      "turbine",
      "solar",
      "nuclear"
    ],
    lens: "电力、散热与网络成为 AI 工厂选址和扩容速度的核心变量。"
  },
  {
    id: "platform",
    label: "云与平台",
    keywords: [
      "kubernetes",
      "cloud",
      "platform",
      "developer",
      "api",
      "orchestration",
      "cluster",
      "scheduler",
      "serverless",
      "container",
      "observability",
      "ray",
      "workload",
      "deployment",
      "deploy",
      "devops",
      "mlops",
      "storage",
      "file system",
      "filesystem",
      "vmware",
      "private cloud"
    ],
    lens: "平台层正在把稀缺算力变成更可调度、更可观测的生产资源。"
  },
  {
    id: "opensource",
    label: "开源生态",
    keywords: [
      "open source",
      "open-source",
      "hugging face",
      "github",
      "weights",
      "repository",
      "community",
      "release",
      "framework",
      "library",
      "apache",
      "mit license",
      "open model"
    ],
    lens: "开源实现与模型权重持续压低部署门槛，也加快能力扩散。"
  },
  {
    id: "research",
    label: "系统研究",
    keywords: [
      "paper",
      "arxiv",
      "research",
      "benchmark",
      "study",
      "algorithm",
      "distributed system",
      "consensus",
      "compaction",
      "scheduling",
      "fault tolerance",
      "memory management",
      "operating system",
      "kernel",
      "compiler"
    ],
    lens: "系统论文与基准测试勾勒出未来一至三年的工程工具箱。"
  },
  {
    id: "industry",
    label: "产业动态",
    keywords: [
      "raises",
      "funding",
      "investment",
      "acquisition",
      "acquire",
      "partnership",
      "contract",
      "revenue",
      "market",
      "valuation",
      "ipo",
      "ipo",
      "pricing",
      "capacity deal",
      "supply deal"
    ],
    lens: "资本与采购合同揭示了未来数个季度的真实算力流向。"
  }
];

const GENERIC_RELEVANCE = [
  { weight: 6, terms: ["ai infrastructure", "compute infrastructure", "ai factory", "ai cluster", "ai supercomputer", "inference cluster"] },
  { weight: 4, terms: ["inference", "model serving", "vllm", "sglang", "tensorrt", "kv cache", "speculative decoding", "quantization", "mixture of experts", "prefill"] },
  { weight: 4, terms: ["distributed training", "pretraining", "pre-training", "post-training", "training cluster", "reinforcement learning", "checkpoint", "foundation model"] },
  { weight: 3.5, terms: ["gpu", "accelerator", "nvlink", "cuda", "rocm", "tpu", "trainium", "inferentia", "blackwell", "hopper", "rubin", "mi300", "mi350", "mi400", "rack-scale"] },
  { weight: 3, terms: ["data center", "datacenter", "data centre", "datacentre", "liquid cooling", "gigawatt", "megawatt", "power grid", "electricity", "infiniBand", "network fabric"] },
  { weight: 2.5, terms: ["kubernetes", "cloud platform", "developer platform", "orchestration", "serverless", "cluster", "scheduler", "storage", "file system", "filesystem", "compiler", "kernel", "benchmark", "throughput", "latency"] },
  { weight: 1.5, terms: ["tokenizer", "agent", "rag", "embeddings", "open source", "open-source", "hugging face", "github", "model weights", "llm", "large language model", "genai", "generative ai"] }
];

const LOW_SIGNAL = [
  "sports",
  "celebrity",
  "horoscope",
  "weather forecast",
  "stock",
  "stocks",
  "investing",
  "investor",
  "shares",
  "price target",
  "buy now",
  "sell-off",
  "wall street",
  "rating upgrade",
  "rating downgrade",
  "nyse",
  "nasdaq",
  "stock movers",
  "best deals",
  "coupon",
  "recipe",
  "box office",
  "game release",
  "black friday",
  "threatens to",
  "into ashes",
  "war resumes",
  "tycoon game",
  "video game",
  "board game",
  "scale your business",
  "right ai infrastructure",
  "military action",
  "potential targets",
  "security concerns amid"
];

export const CATEGORY_META = Object.fromEntries(
  CATEGORY_RULES.map(({ id, label, lens }) => [id, { id, label, lens }])
);

export function normalizeWhitespace(value = "") {
  return String(value).replace(/\s+/g, " ").trim();
}

export function stripHtml(value = "") {
  return normalizeWhitespace(
    String(value)
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
      .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
  );
}

export function truncate(value, maxLength = 230) {
  const clean = normalizeWhitespace(value);
  if (clean.length <= maxLength) return clean;
  const sliced = clean.slice(0, maxLength - 1);
  const boundary = Math.max(sliced.lastIndexOf(" "), sliced.lastIndexOf("，"), sliced.lastIndexOf("。"));
  return `${sliced.slice(0, boundary > maxLength * 0.65 ? boundary : sliced.length).trim()}…`;
}

function textIncludes(text, term) {
  return text.includes(term.toLowerCase());
}

export function relevanceScore(title, summary = "") {
  const titleText = normalizeWhitespace(title).toLowerCase();
  const summaryText = normalizeWhitespace(summary).toLowerCase();
  let score = 0;

  for (const group of GENERIC_RELEVANCE) {
    for (const term of group.terms) {
      if (textIncludes(titleText, term)) score += group.weight * 2.2;
      else if (textIncludes(summaryText, term)) score += group.weight;
    }
  }

  const titleHasHbm = /\bhbm[0-9a-z]*\b/.test(titleText);
  const titleHasHbmContext = /\b(ai|gpu|memory|dram|chip|chips|nvidia|samsung|sk hynix|micron|blackwell|rubin|ascend)\b/.test(titleText);
  if (titleHasHbm && titleHasHbmContext) score += 20;

  if (LOW_SIGNAL.some((term) => textIncludes(titleText, term))) score -= 18;
  if (/\b(iran|irgc)\b/i.test(titleText)) score -= 20;
  if (titleText.length < 22) score -= 1;
  return Math.max(0, Math.round(score * 10) / 10);
}

export function classifyStory(title, summary = "", sourceCategory = "") {
  const titleText = normalizeWhitespace(title).toLowerCase();
  const bodyText = normalizeWhitespace(summary).toLowerCase();
  const scores = new Map();

  for (const rule of CATEGORY_RULES) {
    let score = sourceCategory === rule.id ? 2.2 : 0;
    for (const keyword of rule.keywords) {
      const term = keyword.toLowerCase();
      if (textIncludes(titleText, term)) score += 3;
      if (textIncludes(bodyText, term)) score += 1;
    }
    scores.set(rule.id, score);
  }

  return [...scores.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "platform";
}

export function normalizeUrl(value = "") {
  if (!value) return "";
  try {
    const url = new URL(String(value));
    if (!["http:", "https:"].includes(url.protocol)) return "";
    url.hash = "";
    url.pathname = url.pathname.replace(/\/+$/, "") || "/";
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|spm$|from$|source$|ref$)/i.test(key)) url.searchParams.delete(key);
    }
    return url.toString();
  } catch {
    return "";
  }
}

export function titleKey(title = "") {
  return normalizeWhitespace(title)
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function recencyBoost(publishedAt, now = new Date()) {
  const ageHours = Math.max(0, (now.getTime() - new Date(publishedAt).getTime()) / 36e5);
  if (ageHours > 24 * 14) return -100;
  return Math.max(0, 36 - ageHours * 0.45);
}

export function formatExcerpt(summary = "", maxLength = 230) {
  const clean = stripHtml(summary)
    .replace(/\[(…|\.{3})\]/g, "")
    .replace(/\s*The post .+? appeared first on .+$/i, "")
    .trim();
  return truncate(clean, maxLength);
}

export function extractImage(entry, baseUrl = "") {
  const candidates = [];
  if (entry?.image?.url) candidates.push(entry.image.url);
  if (entry?.thumbnail) candidates.push(entry.thumbnail);
  if (Array.isArray(entry?.enclosure)) {
    for (const enclosure of entry.enclosure) candidates.push(enclosure?.["@_url"] || enclosure?.url);
  } else if (entry?.enclosure) {
    candidates.push(entry.enclosure["@_url"] || entry.enclosure.url);
  }

  const mediaContent = Array.isArray(entry?.["media:content"]) ? entry["media:content"] : [entry?.["media:content"]];
  for (const media of mediaContent) {
    if (media?.["@_url"]) candidates.push(media["@_url"]);
  }
  const mediaThumbs = Array.isArray(entry?.["media:thumbnail"]) ? entry["media:thumbnail"] : [entry?.["media:thumbnail"]];
  for (const media of mediaThumbs) {
    if (media?.["@_url"]) candidates.push(media["@_url"]);
  }

  if (Array.isArray(entry?.["media:group"])) {
    for (const group of entry["media:group"]) {
      const nested = group?.["media:content"];
      for (const media of Array.isArray(nested) ? nested : [nested]) {
        if (media?.["@_url"]) candidates.push(media["@_url"]);
      }
    }
  }

  for (const raw of candidates) {
    const decoded = String(raw || "").replace(/&amp;/g, "&");
    try {
      const url = new URL(decoded, baseUrl || undefined);
      if (["http:", "https:"].includes(url.protocol)) return url.toString();
    } catch {
      // Try the next candidate.
    }
  }
  return "";
}

export function xmlValue(value) {
  if (value == null) return "";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return xmlValue(value[0]);
  if (typeof value === "object") {
    if (value["#cdata"] != null) return String(value["#cdata"]);
    if (value["#text"] != null) return String(value["#text"]);
    if (value["@_href"]) return String(value["@_href"]);
  }
  return "";
}

export function escapeXml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
