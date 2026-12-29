import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyStory,
  escapeXml,
  extractImage,
  formatExcerpt,
  normalizeUrl,
  recencyBoost,
  relevanceScore,
  stripHtml,
  titleKey
} from "./lib/news.mjs";

test("strips markup and entities from feed summaries", () => {
  assert.equal(stripHtml("<p>GPU &amp; <strong>inference</strong>&nbsp;at scale</p>"), "GPU & inference at scale");
});

test("normalizes tracking URLs and rejects unsafe protocols", () => {
  assert.equal(normalizeUrl("https://example.com/post/?utm_source=x&id=7#top"), "https://example.com/post?id=7");
  assert.equal(normalizeUrl("javascript:alert(1)"), "");
});

test("scores AI infrastructure stories above generic model stories", () => {
  const infra = relevanceScore("Inside a vLLM kernel: KV cache, CUDA graphs and HBM memory bandwidth");
  const generic = relevanceScore("A new prompt gallery for creative teams");
  assert.ok(infra > generic);
  assert.ok(infra > 40);
});

test("penalizes funding and market stories for an engineering audience", () => {
  const infraFunding = relevanceScore("vLLM startup raises $50 million in funding round");
  const market = relevanceScore("HBM market forecast and Nvidia market share");
  assert.ok(infraFunding < 10);
  assert.ok(market < 10);
});

test("scores and filters Chinese engineering content", () => {
  const infra = relevanceScore("蚂蚁联合平头哥完成多模态 MoE 推理优化，单卡吞吐显著提升");
  const funding = relevanceScore("某大模型公司完成 5 亿元融资，估值创新高");
  assert.ok(infra > 40);
  assert.ok(funding < 10);
});

test("does not confuse unrelated HBM acronyms with high-bandwidth memory", () => {
  assert.ok(relevanceScore("HBM Nigeria trains 120 people in vocational skills") < 6);
  assert.ok(relevanceScore("SK hynix begins HBM4E memory production for AI chips") >= 20);
});

test("classifies common infrastructure subjects", () => {
  assert.equal(classifyStory("vLLM cuts KV cache latency for model serving"), "inference");
  assert.equal(classifyStory("NCCL all-reduce and RDMA topology for GPU clusters"), "datacenter");
  assert.equal(classifyStory("Triton CUDA kernel doubles HBM memory bandwidth"), "compute");
  assert.equal(classifyStory("Distributed training cluster with checkpoint orchestration"), "training");
  assert.equal(classifyStory("vLLM 推理框架通过 KV 缓存优化降低首 Token 延迟"), "inference");
});

test("extracts safe feed images", () => {
  assert.equal(
    extractImage({ "media:content": { "@_url": "https://cdn.example.com/rack.jpg" } }),
    "https://cdn.example.com/rack.jpg"
  );
  assert.equal(extractImage({ enclosure: { "@_url": "javascript:alert(1)" } }), "");
});

test("deduplication keys ignore case and punctuation", () => {
  assert.equal(titleKey("GPU, Power & The AI Data Center!"), titleKey("gpu power and the ai data center"));
});

test("recency boost rejects stale items and rewards new ones", () => {
  const now = new Date("2026-12-28T00:00:00Z");
  assert.ok(recencyBoost("2026-12-27T12:00:00Z", now) > recencyBoost("2026-12-24T12:00:00Z", now));
  assert.equal(recencyBoost("2026-12-01T00:00:00Z", now), -100);
});

test("formats clean excerpts and escapes XML", () => {
  assert.equal(formatExcerpt("<p>Hello&nbsp;world &amp; team</p>"), "Hello world & team");
  assert.equal(escapeXml(`A&B <tag attr="x">`), "A&amp;B &lt;tag attr=&quot;x&quot;&gt;");
});
