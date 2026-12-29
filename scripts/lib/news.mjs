const CATEGORY_RULES = [
  {
    id: "inference",
    label: "推理优化",
    keywords: [
      "inference",
      "vllm",
      "sglang",
      "tensorrt-llm",
      "kv cache",
      "pagedattention",
      "continuous batching",
      "speculative decoding",
      "quantization",
      "fp8",
      "fp4",
      "throughput",
      "latency",
      "ttft",
      "tpot",
      "p99",
      "tokens per second",
      "token/s",
      "ollama",
      "llama.cpp",
      "model serving",
      "batch inference",
      "disaggregation",
      "prefill",
      "decode",
      "scheduler",
      "routing",
      "lora serving",
      "推理",
      "推理服务",
      "推理框架",
      "推理引擎",
      "模型服务",
      "模型路由",
      "投机解码",
      "连续批处理",
      "预填充",
      "解码",
      "kv缓存",
      "显存缓存",
      "首token延迟"
    ],
    lens: "重点看调度策略、KV Cache、批处理、量化以及延迟与吞吐之间的权衡。",
    question: "这套方案如何影响 TTFT、TPOT、吞吐、尾延迟与显存占用？"
  },
  {
    id: "training",
    label: "训练系统",
    keywords: [
      "training",
      "pre-training",
      "pretraining",
      "post-training",
      "fine-tuning",
      "finetuning",
      "reinforcement learning",
      "checkpoint",
      "gradient",
      "optimizer",
      "distributed training",
      "parallelism",
      "tensor parallel",
      "pipeline parallel",
      "expert parallel",
      "data parallel",
      "context parallel",
      "fsdp",
      "deepspeed",
      "megatron",
      "gradient checkpointing",
      "async checkpoint",
      "elastic training",
      "communication overlap",
      "dataloader",
      "zero redundancy",
      "pytorch",
      "jax",
      "训练",
      "分布式训练",
      "预训练",
      "后训练",
      "微调",
      "并行训练",
      "张量并行",
      "流水并行",
      "专家并行",
      "数据并行",
      "上下文并行",
      "长上下文训练",
      "通信重叠",
      "梯度检查点",
      "断点续训"
    ],
    lens: "重点看并行切分、通信重叠、显存峰值、容错恢复与训练吞吐。",
    question: "通信占比、显存峰值、扩展效率与故障恢复路径分别是多少？"
  },
  {
    id: "compute",
    label: "GPU 与内核",
    keywords: [
      "gpu",
      "cuda",
      "rocm",
      "triton",
      "kernel",
      "compiler",
      "flashattention",
      "flash attention",
      "cutlass",
      "tensorrt",
      "tensor core",
      "warp",
      "occupancy",
      "shared memory",
      "cuda graph",
      "hbm",
      "nvlink",
      "memory bandwidth",
      "roofline",
      "tpu",
      "trainium",
      "inferentia",
      "blackwell",
      "hopper",
      "rubin",
      "mi300",
      "mi350",
      "mi400",
      "rdna",
      "sycl",
      "ptx",
      "sass",
      "autotuning",
      "算子",
      "内核",
      "编译器",
      "显卡",
      "加速卡",
      "国产芯片",
      "昇腾",
      "寒武纪",
      "海光",
      "摩尔线程",
      "壁仞",
      "燧原",
      "昆仑芯",
      "张量核心",
      "显存带宽",
      "显存",
      "高带宽内存"
    ],
    lens: "重点看 GPU 架构、内核实现、编译器路径、内存层次与实测吞吐。",
    question: "瓶颈究竟在计算、显存带宽、互连、内核启动开销还是编译器生成质量？"
  },
  {
    id: "datacenter",
    label: "集群与网络",
    keywords: [
      "cluster",
      "nccl",
      "rdma",
      "roce",
      "infiniband",
      "ethernet",
      "interconnect",
      "network fabric",
      "congestion control",
      "topology",
      "collective communication",
      "all-reduce",
      "allreduce",
      "rank",
      "nic",
      "dpdk",
      "gpudirect",
      "distributed filesystem",
      "lustre",
      "nvme",
      "object storage",
      "checkpoint storage",
      "fault tolerance",
      "straggler",
      "gpu cluster",
      "rack-scale",
      "memory fabric",
      "集群",
      "集合通信",
      "集群网络",
      "分布式存储",
      "拓扑",
      "拥塞控制",
      "故障域",
      "智算集群",
      "算力集群",
      "通信算子",
      "网络拥塞",
      "梯度同步"
    ],
    lens: "重点看拓扑、拥塞控制、集合通信、存储吞吐和故障域设计。",
    question: "拓扑和拥塞会怎样影响扩展效率，故障时数据路径能否快速恢复？"
  },
  {
    id: "platform",
    label: "平台工程",
    keywords: [
      "kubernetes",
      "gpu operator",
      "dynamic resource allocation",
      "gpu scheduling",
      "scheduler",
      "slurm",
      "ray",
      "serverless gpu",
      "multi-tenant",
      "gpu sharing",
      "mig",
      "mps",
      "observability",
      "profiling",
      "tracing",
      "opentelemetry",
      "autoscaling",
      "orchestration",
      "container",
      "deployment",
      "devops",
      "inference gateway",
      "control plane",
      "data plane",
      "canary",
      "rate limit",
      "queueing",
      "调度",
      "算力调度",
      "gpu调度",
      "资源池",
      "多租户",
      "可观测性",
      "弹性扩缩容",
      "推理网关",
      "平台工程",
      "云原生"
    ],
    lens: "重点看 GPU 调度粒度、隔离机制、弹性策略、可观测性与多租户边界。",
    question: "调度与隔离机制是否清晰，监控指标能否定位排队、抖动和资源碎片？"
  },
  {
    id: "opensource",
    label: "开源项目",
    keywords: [
      "open source",
      "open-source",
      "hugging face",
      "github",
      "release",
      "framework",
      "library",
      "pull request",
      "benchmark",
      "reproduce",
      "implementation",
      "show hn",
      "llama.cpp",
      "flash-attention",
      "vllm",
      "sglang",
      "triton",
      "开源",
      "版本发布",
      "代码仓库",
      "开源实现",
      "国产开源",
      "社区版"
    ],
    lens: "重点看实现路径、依赖变化、性能数据、接口兼容与可复现实验。",
    question: "如何复现它的基准，它与现有实现的接口、性能和维护成本差异是什么？"
  },
  {
    id: "research",
    label: "论文与基准",
    keywords: [
      "paper",
      "arxiv",
      "research",
      "benchmark",
      "algorithm",
      "distributed system",
      "system design",
      "ablation",
      "baseline",
      "evaluation",
      "scalability",
      "reproducibility",
      "fault tolerance",
      "memory management",
      "runtime",
      "measurement",
      "mlperf",
      "technical report",
      "论文",
      "基准测试",
      "评测",
      "消融实验",
      "可复现",
      "技术报告",
      "系统设计",
      "内存管理",
      "运行时"
    ],
    lens: "重点看问题定义、系统设计、基线公平性、扩展性与可复现性。",
    question: "收益来自算法、系统还是特定硬件条件？基线和消融实验是否足够公平？"
  },
  {
    id: "industry",
    label: "工程实践",
    keywords: [
      "deep dive",
      "how we",
      "how to",
      "tutorial",
      "guide",
      "explained",
      "from scratch",
      "lessons learned",
      "case study",
      "production",
      "under the hood",
      "architecture",
      "engineering",
      "migration",
      "postmortem",
      "debugging",
      "optimization",
      "performance tuning",
      "实战",
      "实践",
      "指南",
      "教程",
      "深度解析",
      "复盘",
      "架构设计",
      "性能优化",
      "生产环境",
      "从零实现",
      "避坑"
    ],
    lens: "重点看生产约束、架构权衡、排障过程与可迁移的工程经验。",
    question: "哪些约束和取舍可以迁移到自己的生产环境，哪些只适用于特定系统？"
  }
];

const GENERIC_RELEVANCE = [
  {
    weight: 5.2,
    terms: [
      "vllm",
      "sglang",
      "tensorrt-llm",
      "kv cache",
      "pagedattention",
      "continuous batching",
      "speculative decoding",
      "prefill",
      "decode disaggregation",
      "chunked prefill",
      "flashattention",
      "flash attention",
      "cuda kernel",
      "triton kernel",
      "cuda graph",
      "tensor parallel",
      "pipeline parallel",
      "expert parallel",
      "context parallel",
      "fsdp",
      "deepspeed",
      "megatron",
      "nccl",
      "rdma",
      "roce",
      "infiniband",
      "gpudirect",
      "tensorrt",
      "llama.cpp",
      "mlc",
      "deepgemm"
    ]
  },
  {
    weight: 4.4,
    terms: [
      "inference",
      "model serving",
      "serving engine",
      "throughput",
      "latency",
      "ttft",
      "tpot",
      "p99",
      "tokens per second",
      "token/s",
      "quantization",
      "fp8",
      "fp4",
      "mixture of experts",
      "moe",
      "distributed training",
      "training cluster",
      "gradient checkpointing",
      "async checkpoint",
      "checkpointing",
      "communication overlap",
      "collective communication",
      "all-reduce",
      "allreduce",
      "roofline",
      "occupancy",
      "shared memory",
      "tensor core",
      "memory bandwidth",
      "nvlink",
      "cuda",
      "rocm",
      "triton",
      "kernel fusion",
      "compiler",
      "autotuning",
      "ptx",
      "sass"
    ]
  },
  {
    weight: 3.7,
    terms: [
      "gpu cluster",
      "gpu scheduling",
      "kubernetes",
      "gpu operator",
      "dynamic resource allocation",
      "serverless gpu",
      "multi-tenant",
      "gpu sharing",
      "mig",
      "slurm",
      "ray",
      "network fabric",
      "congestion control",
      "topology",
      "distributed filesystem",
      "object storage",
      "lustre",
      "nvme",
      "checkpoint storage",
      "fault tolerance",
      "straggler",
      "profiling",
      "tracing",
      "observability",
      "autoscaling",
      "orchestration",
      "inference gateway"
    ]
  },
  {
    weight: 4.2,
    terms: [
      "deep dive",
      "how we",
      "how to",
      "tutorial",
      "guide",
      "explained",
      "from scratch",
      "lessons learned",
      "case study",
      "under the hood",
      "architecture",
      "benchmark",
      "evaluation",
      "performance tuning",
      "optimization",
      "scaling",
      "production",
      "paper",
      "arxiv",
      "technical report",
      "mlperf",
      "reproducibility",
      "ablation",
      "baseline"
    ]
  },
  {
    weight: 5.2,
    terms: [
      "推理框架",
      "推理引擎",
      "模型服务",
      "模型路由",
      "投机解码",
      "连续批处理",
      "预填充",
      "解码",
      "kv缓存",
      "显存缓存",
      "算子融合",
      "算子优化",
      "显存优化",
      "显存带宽",
      "模型压缩",
      "模型蒸馏",
      "推理优化",
      "混合专家",
      "分布式训练",
      "训练框架",
      "张量并行",
      "流水并行",
      "专家并行",
      "数据并行",
      "上下文并行",
      "梯度检查点",
      "断点续训",
      "集合通信",
      "通信算子",
      "集群网络",
      "智算集群",
      "算力集群"
    ]
  },
  {
    weight: 4.4,
    terms: [
      "大模型部署",
      "模型部署",
      "推理",
      "高性能推理",
      "吞吐",
      "单卡吞吐",
      "降低延迟",
      "延迟优化",
      "吞吐量",
      "首token延迟",
      "尾延迟",
      "显存占用",
      "推理加速",
      "计算图",
      "编译器",
      "自动调优",
      "性能调优",
      "性能剖析",
      "算子",
      "内核",
      "稀疏计算",
      "混合专家",
      "显存",
      "国产算力",
      "国产芯片",
      "昇腾",
      "寒武纪",
      "海光",
      "摩尔线程",
      "壁仞",
      "燧原",
      "昆仑芯",
      "高带宽内存",
      "大模型训练",
      "并行训练",
      "模型适配",
      "硬件适配",
      "开源模型"
    ]
  },
  {
    weight: 3.7,
    terms: [
      "算力调度",
      "gpu调度",
      "资源调度",
      "多租户",
      "可观测性",
      "分布式存储",
      "对象存储",
      "故障恢复",
      "弹性扩缩容",
      "推理网关",
      "服务网格",
      "资源池",
      "集群调度",
      "集群",
      "智算集群",
      "算力集群"
    ]
  },
  {
    weight: 4.2,
    terms: [
      "深度解析",
      "深入浅出",
      "实战",
      "从零实现",
      "从零开始",
      "教程",
      "指南",
      "避坑",
      "复盘",
      "性能优化",
      "架构设计",
      "生产环境",
      "落地实践",
      "技术解读",
      "案例分享",
      "基准测试",
      "评测",
      "消融实验",
      "可复现",
      "技术报告",
      "论文",
      "优化"
    ]
  },
  {
    weight: 1.2,
    terms: [
      "tokenizer",
      "open source",
      "open-source",
      "hugging face",
      "github",
      "model weights",
      "llm",
      "large language model",
      "generative ai",
      "foundation model",
      "大模型",
      "多模态",
      "智能体",
      "开源"
    ]
  }
];

const LOW_SIGNAL = [
  "funding",
  "raises $",
  "raises ",
  "valuation",
  "investment",
  "investor",
  "acquisition",
  "acquires",
  "ipo",
  "revenue",
  "earnings",
  "market share",
  "market ",
  " market",
  "price increase",
  "price war",
  "pricing",
  "contract",
  "partnership",
  "supply deal",
  "capacity deal",
  "permit",
  "zoning",
  "tariff",
  "lawsuit",
  "ceo",
  "data center boom",
  "data centre boom",
  "billion-dollar",
  "clean energy",
  "nuclear power",
  "power purchase",
  "grid connection",
  "real estate",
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
  "security concerns amid",
  "cyberattack",
  "cyber attack",
  "cyber attacks",
  "flood protection",
  "token processing",
  "融资",
  "估值",
  "股价",
  "股票",
  "领投",
  "跟投",
  "投资人",
  "上市",
  "收购",
  "营收",
  "收入",
  "订单",
  "合同",
  "市场份额",
  "价格战",
  "优惠",
  "促销",
  "销量",
  "拿地",
  "地产",
  "补贴",
  "政策",
  "审批",
  "战争",
  "袭击",
  "威胁",
  "发布会",
  "新品发布",
  "开发者数量",
  "开发者超",
  "生态大会"
];

export const CATEGORY_META = Object.fromEntries(
  CATEGORY_RULES.map(({ id, label, lens, question }) => [id, { id, label, lens, question }])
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

  if (LOW_SIGNAL.some((term) => textIncludes(titleText, term))) score -= 30;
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
