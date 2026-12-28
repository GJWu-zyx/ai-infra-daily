# AI Infra Daily

每天自动更新的 AI 基础设施新闻子站，发布于 [GJWu-zyx.github.io/ai-infra-daily](https://GJWu-zyx.github.io/ai-infra-daily/)。

站点从全球技术媒体、模型公司、开源社区、论文源与开发者讨论中抓取最新内容，按 AI Infra 相关度、来源质量、时效和讨论热度自动筛选，再归入推理与服务、训练与模型、芯片与算力、数据中心、云与平台、开源生态、系统研究和产业动态。标题、摘要与要点会在采集阶段翻译整理为中文，卡片打开站内阅读页，不直接跳转外站。

## 工作方式

- `scripts/collect-news.mjs` 并发抓取 15 个 RSS、Atom、JSON API 与 Google News 查询源，并调用无需密钥的翻译接口生成中文标题与摘要。
- `scripts/lib/news.mjs` 负责相关性评分、分类、去重、摘要清理、图片与链接校验。
- 抓取结果写入 `data/news.json`，同时生成 `feed.xml` 和 `sitemap.xml`。
- `.github/workflows/daily.yml` 每天北京时间 08:30（UTC 00:30）运行采集、测试、提交和 Pages 部署。
- 也可以在 GitHub Actions 页面手动运行 `Update news and deploy Pages`。

新闻标题、摘要和图片来自原始发布方，点击卡片会跳转到原文。自动分类和摘录不替代人工判断。

## 本地使用

需要 Node.js 24 或更新版本。

```bash
npm ci
npm run collect
npm test
npm run serve
```

打开 `http://127.0.0.1:4173`。浏览器验收可用：

```bash
npm run build
npm run check:site
```

`check:site` 会使用本机 Chrome 或 Edge，检查桌面和移动端布局、筛选、搜索、主题切换，并截屏到 `work/screenshots/`。

## 调整信息源

信息源定义在 `scripts/collect-news.mjs` 顶部的 `SOURCES` 数组。每个来源包含展示名称、抓取地址、类型、基础权重和默认分类。关键词、排除词与分类规则位于 `scripts/lib/news.mjs`。

采集时即使单个来源失败，也不会破坏已有快照；如果最终相关新闻不足 5 条，脚本会保留上一次 `data/news.json` 并返回失败状态。

## 发布

站点仓库为 [GJWu-zyx/ai-infra-daily](https://github.com/GJWu-zyx/ai-infra-daily)，作为 `GJWu-zyx.github.io` 的项目子站发布。工作流使用 `GITHUB_TOKEN` 提交每日快照，不需要额外密钥。

代码以 MIT License 发布；抓取到的新闻内容、商标和图片仍归各自权利人所有。
