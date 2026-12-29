# AI Infra Daily

面向 AI Infra 工程师的每日技术与学习子站，发布于 [GJWu-zyx.github.io/ai-infra-daily](https://GJWu-zyx.github.io/ai-infra-daily/)。

站点从官方工程博客、开源版本发布、系统论文、性能基准和开发者讨论中抓取内容，优先收录推理优化、训练系统、GPU 与内核、集群网络、平台工程、开源项目和论文基准。融资、股价、政策审批、地产与泛数据中心新闻会被降权或过滤。

每条内容会在采集阶段生成中文标题、中文摘要、技术看点与一个可对照的工程问题。卡片在站内打开阅读页，不直接跳转外站；原始报道只作为阅读页底部的次级来源链接。

## 工作方式

- `scripts/collect-news.mjs` 并发抓取 28 个信息源，包括 NVIDIA Technical Blog、PyTorch、MLCommons、Meta/Netflix 工程博客、Google Research、JAX、arXiv 系统论文查询、GitHub Release Notes、Hacker News 技术讨论，以及新智元、量子位、InfoQ 中文、雷锋网、OSCHINA、IT之家等国内来源。
- `scripts/lib/news.mjs` 负责工程相关性评分、商业噪声过滤、技术分类、去重、摘要清理、图片与链接校验。
- 抓取结果写入 `data/news.json`，同时生成 `feed.xml` 和 `sitemap.xml`。
- `.github/workflows/daily.yml` 每天北京时间 08:30（UTC 00:30）运行采集、测试、提交和 Pages 部署，并在 10:30、12:30 提供补跑窗口；如果当天快照已经存在，补跑会自动跳过。
- 也可以在 GitHub Actions 页面手动运行 `Update news and deploy Pages`。

新闻标题、摘要和图片来自原始发布方，本站进行自动翻译、筛选与工程化整理。机器翻译与分类不替代对论文、源码和基准的完整阅读。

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

`check:site` 会使用本机 Chrome 或 Edge，检查桌面和移动端布局、筛选、搜索、主题切换、中文阅读弹层，并截屏到 `work/screenshots/`。

## 调整信息源

信息源定义在 `scripts/collect-news.mjs` 顶部的 `SOURCES` 数组。每个来源包含展示名称、抓取地址、类型、基础权重和默认分类。关键词、排除词与分类规则位于 `scripts/lib/news.mjs`。

采集时即使单个来源失败，也不会破坏已有快照；如果最终相关新闻不足 5 条，脚本会保留上一次 `data/news.json` 并返回失败状态。

## 发布

站点仓库为 [GJWu-zyx/ai-infra-daily](https://github.com/GJWu-zyx/ai-infra-daily)，作为 `GJWu-zyx.github.io` 的项目子站发布。工作流使用 `GITHUB_TOKEN` 提交每日快照，不需要额外密钥。

代码以 MIT License 发布；抓取到的新闻内容、商标和图片仍归各自权利人所有。
