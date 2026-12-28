const PAGE_SIZE = 12;
const CATEGORY_ORDER = [
  "inference",
  "training",
  "compute",
  "datacenter",
  "platform",
  "opensource",
  "research",
  "industry"
];

const state = {
  data: null,
  category: "all",
  query: "",
  sort: "score",
  visible: PAGE_SIZE
};

const dom = {};

function $(selector) {
  return document.querySelector(selector);
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  return element;
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : "#";
  } catch {
    return "#";
  }
}

function icon(name, className = "") {
  const element = document.createElement("i");
  element.dataset.lucide = name;
  if (className) element.className = className;
  element.setAttribute("aria-hidden", "true");
  return element;
}

function refreshIcons(root = document) {
  if (window.lucide?.createIcons) {
    window.lucide.createIcons({
      root,
      attrs: {
        "aria-hidden": "true",
        width: 16,
        height: 16,
        "stroke-width": 1.8
      }
    });
  }
}

function formatEditionDate(value) {
  const date = new Date(value);
  const parts = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `VOL. ${values.year}.${values.month}.${values.day}`;
}

function formatUpdatedAt(value) {
  const formatter = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  return `更新于 ${formatter.format(new Date(value))} · 北京时间`;
}

function formatStoryDate(value) {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "short",
    day: "numeric"
  }).format(new Date(value));
}

function relativeTime(value) {
  const diff = new Date(value).getTime() - Date.now();
  const abs = Math.abs(diff);
  const formatter = new Intl.RelativeTimeFormat("zh-CN", { numeric: "auto" });
  if (abs < 36e5) return formatter.format(Math.round(diff / 6e4), "minute");
  if (abs < 864e5) return formatter.format(Math.round(diff / 36e5), "hour");
  return formatter.format(Math.round(diff / 864e5), "day");
}

function nextSyncLabel() {
  const now = new Date();
  const target = new Date(now);
  target.setUTCHours(0, 30, 0, 0);
  if (target <= now) target.setUTCDate(target.getUTCDate() + 1);
  const formatted = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(target);
  return `下次同步 ${formatted}`;
}

function setExternalLink(element, url) {
  element.href = safeExternalUrl(url);
  element.target = "_blank";
  element.rel = "noopener noreferrer";
}

function attachImage(container, story, fallbackLabel = "AI INFRA") {
  container.replaceChildren();
  container.classList.remove("is-fallback");

  const fallback = createElement("div", "media-fallback");
  fallback.setAttribute("aria-hidden", "true");
  fallback.append(createElement("span", "", story.sourceShort || fallbackLabel), createElement("small", "", "DAILY SIGNAL"));
  container.append(fallback);

  if (!story.image || !/^https?:\/\//i.test(story.image)) {
    container.classList.add("is-fallback");
    return;
  }

  const image = document.createElement("img");
  image.src = story.image;
  image.alt = "";
  image.loading = container.closest(".lead-story, .reader") ? "eager" : "lazy";
  image.decoding = "async";
  image.referrerPolicy = "no-referrer";
  image.addEventListener("error", () => container.classList.add("is-fallback"), { once: true });
  container.prepend(image);
}

function buildCategoryTag(story) {
  const tag = createElement("span", "category-tag", story.categoryLabel);
  tag.dataset.category = story.category;
  return tag;
}

function buildFormatTag(story) {
  return story.formatLabel ? createElement("span", "format-tag", story.formatLabel) : null;
}

function renderMeta(story) {
  const meta = createElement("div", "story-meta");
  meta.append(buildCategoryTag(story));
  const formatTag = buildFormatTag(story);
  if (formatTag) meta.append(formatTag);
  meta.append(createElement("span", "", story.source), createElement("span", "", "·"));
  const time = createElement("time", "", relativeTime(story.publishedAt));
  time.dateTime = story.publishedAt;
  time.title = `${formatStoryDate(story.publishedAt)} · ${new Date(story.publishedAt).toLocaleString("zh-CN")}`;
  meta.append(time);
  return meta;
}

function displayTitle(story) {
  return story.titleZh || story.title;
}

function displaySummary(story) {
  return story.summaryZh || story.summary || story.lens || "该消息暂无更多摘要内容。";
}

function attachStoryOpen(button, story, label = "") {
  button.type = "button";
  if (label) button.setAttribute("aria-label", label);
  button.addEventListener("click", () => openStory(story));
  return button;
}

function openStory(story, { updateHash = true } = {}) {
  if (!story || !dom.reader) return;

  attachImage(dom.readerMedia, story);
  dom.readerMeta.replaceChildren(buildCategoryTag(story));
  const readerFormat = buildFormatTag(story);
  if (readerFormat) dom.readerMeta.append(readerFormat);
  dom.readerMeta.append(createElement("span", "", story.source), createElement("span", "", "·"));
  const date = createElement("time", "", new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    year: "numeric",
    month: "long",
    day: "numeric"
  }).format(new Date(story.publishedAt)));
  date.dateTime = story.publishedAt;
  dom.readerMeta.append(date);
  dom.readerTitle.textContent = displayTitle(story);
  dom.readerOriginal.textContent = `原文标题：${story.title}`;
  dom.readerOriginal.hidden = !story.title || story.title === displayTitle(story);
  dom.readerSummary.textContent = displaySummary(story);
  dom.readerPoints.replaceChildren();

  const points = story.keyPointsZh?.length
    ? story.keyPointsZh
    : [
        `核心动态：${displayTitle(story)}`,
        `技术看点：${story.lens || "值得持续关注的基础设施信号。"}`,
        `工程问题：${story.questionZh || "这项改动在你的负载、硬件与 SLA 下是否仍然成立？"}`
      ];
  for (const point of points) {
    const item = createElement("div", "reader__point");
    const separator = point.indexOf("：");
    if (separator > 0) {
      item.append(createElement("span", "", point.slice(0, separator)), createElement("p", "", point.slice(separator + 1)));
    } else {
      item.append(createElement("p", "", point));
    }
    dom.readerPoints.append(item);
  }

  dom.readerSource.textContent = `${story.source} · ${formatStoryDate(story.publishedAt)}`;
  setExternalLink(dom.readerOriginalLink, story.url);
  dom.reader.showModal();
  document.body.classList.add("reader-open");
  if (updateHash) {
    history.replaceState(null, "", `${location.pathname}${location.search}#story-${story.id}`);
  }
  refreshIcons(dom.reader);
}

function closeStory() {
  if (!dom.reader?.open) return;
  dom.reader.close();
}

function renderLead(story) {
  const media = dom.leadMedia;
  attachImage(media, story);
  const badge = createElement("span", "media-frame__badge", `LEAD / ${story.categoryLabel}`);
  media.append(badge);
  media.onclick = () => openStory(story);
  media.setAttribute("aria-label", `阅读中文摘要：${displayTitle(story)}`);

  dom.leadCategory.textContent = story.categoryLabel;
  dom.leadCategory.dataset.category = story.category;
  dom.leadFormat.textContent = story.formatLabel || "";
  dom.leadFormat.hidden = !story.formatLabel;
  dom.leadSource.textContent = story.source;
  dom.leadTime.textContent = relativeTime(story.publishedAt);
  dom.leadTime.dateTime = story.publishedAt;
  const titleButton = dom.leadTitle.querySelector("button") || createElement("button", "story-title-button");
  titleButton.textContent = displayTitle(story);
  titleButton.onclick = () => openStory(story);
  dom.leadTitle.replaceChildren(titleButton);
  dom.leadSummary.textContent = displaySummary(story);
  dom.leadLens.textContent = story.lens || "值得持续关注的基础设施信号。";
  dom.leadLink.onclick = () => openStory(story);
}

function renderTopStories(stories) {
  dom.topStories.replaceChildren();
  if (!stories.length) {
    dom.topStories.append(createElement("li", "story-placeholder", "今日暂无更多焦点"));
    return;
  }

  for (const [index, story] of stories.entries()) {
    const item = createElement("li", "top-story");
    item.append(createElement("span", "top-story__number", String(index + 2).padStart(2, "0")));
    const body = createElement("div");
    body.append(renderMeta(story));
    const heading = createElement("h3");
    const button = createElement("button", "story-title-button", displayTitle(story));
    attachStoryOpen(button, story, `阅读中文摘要：${displayTitle(story)}`);
    heading.append(button);
    body.append(heading);
    const sourceRow = createElement("div", "top-story__source");
    sourceRow.append(createElement("span", "", story.source), createElement("span", "", `R${Math.round(story.relevance)}`));
    body.append(sourceRow);
    item.append(body);
    dom.topStories.append(item);
  }
}

function renderPulse() {
  dom.categoryPulse.replaceChildren();
  const categories = state.data.categories || [];
  const maxCount = Math.max(...categories.map((item) => item.count), 1);

  for (const item of categories) {
    const button = createElement("button", "pulse-item");
    button.type = "button";
    button.dataset.category = item.id;
    button.setAttribute("aria-label", `筛选${item.label}，${item.count} 条`);
    if (state.category === item.id) button.classList.add("is-active");
    button.append(createElement("span", "pulse-item__label", item.label));
    const track = createElement("span", "pulse-item__track");
    const bar = createElement("span", "pulse-item__bar");
    bar.style.width = `${Math.max(6, Math.round((item.count / maxCount) * 100))}%`;
    track.append(bar);
    button.append(track, createElement("span", "pulse-item__count", String(item.count)));
    button.addEventListener("click", () => setCategory(item.id));
    dom.categoryPulse.append(button);
  }
}

function renderSources() {
  dom.sourceWatch.replaceChildren();
  for (const source of state.data.sources) {
    const item = createElement("div", `source-item${source.status === "error" ? " is-error" : source.status === "empty" ? " is-empty" : ""}`);
    item.title =
      source.status === "error"
        ? `${source.name}：${source.error || "抓取失败"}`
        : source.status === "empty"
          ? `${source.name}：当前没有更新`
          : `${source.name}：抓取 ${source.fetched} 条`;
    item.append(createElement("span", "source-item__dot"));
    item.append(createElement("span", "source-item__name", source.name));
    item.append(
      createElement(
        "span",
        "source-item__count",
        source.status === "error" ? "ERR" : source.status === "empty" ? "IDLE" : String(source.fetched).padStart(2, "0")
      )
    );
    dom.sourceWatch.append(item);
  }
  dom.sourceSummary.textContent = `${state.data.stats.sourcesOnline}/${state.data.stats.sourcesMonitored} ONLINE`;
}

function renderFilters() {
  dom.categoryFilters.replaceChildren();
  const total = state.data.stories.length;
  const countById = new Map(state.data.categories.map((item) => [item.id, item.count]));
  const categories = [
    ...state.data.categories.map((item) => item.id),
    ...CATEGORY_ORDER.filter((id) => !countById.has(id) && false)
  ];
  const labels = new Map(state.data.categories.map((item) => [item.id, item.label]));
  const all = [{ id: "all", label: "全部", count: total }, ...categories.map((id) => ({ id, label: labels.get(id), count: countById.get(id) }))];

  for (const category of all) {
    const button = createElement("button", "filter-chip");
    button.type = "button";
    button.dataset.category = category.id;
    button.setAttribute("aria-pressed", String(state.category === category.id));
    button.append(createElement("span", "", category.label), createElement("span", "filter-chip__count", String(category.count)));
    button.addEventListener("click", () => setCategory(category.id));
    dom.categoryFilters.append(button);
  }
}

function filteredStories() {
  const query = state.query.trim().toLowerCase();
  let stories = state.data.stories.filter((story) => {
    if (state.category !== "all" && story.category !== state.category) return false;
    if (!query) return true;
    return `${story.title} ${story.titleZh || ""} ${story.summary} ${story.summaryZh || ""} ${story.source} ${story.categoryLabel} ${story.formatLabel || ""} ${story.lens || ""}`
      .toLowerCase()
      .includes(query);
  });

  stories = [...stories].sort((a, b) => {
    if (state.sort === "date") return new Date(b.publishedAt) - new Date(a.publishedAt);
    return b.score - a.score;
  });
  return stories;
}

function buildStoryCard(story, index) {
  const article = createElement("article", "story-item");
  article.style.animationDelay = `${Math.min(index, 8) * 35}ms`;

  const mediaButton = createElement("button", "media-frame story-item__media");
  attachStoryOpen(mediaButton, story, `阅读中文摘要：${displayTitle(story)}`);
  attachImage(mediaButton, story);
  article.append(mediaButton);
  article.append(renderMeta(story));

  const heading = createElement("h3");
  const titleButton = createElement("button", "story-title-button", displayTitle(story));
  attachStoryOpen(titleButton, story, `阅读中文摘要：${displayTitle(story)}`);
  heading.append(titleButton);
  article.append(heading);

  article.append(createElement("p", "story-item__summary", displaySummary(story)));

  const footer = createElement("div", "story-item__footer");
  const source = createElement("div", "story-item__source");
  source.append(createElement("span", "source-marker", story.sourceShort?.slice(0, 2) || "AI"));
  source.append(createElement("span", "", story.source));
  const date = createElement("time", "", formatStoryDate(story.publishedAt));
  date.dateTime = story.publishedAt;
  date.title = relativeTime(story.publishedAt);
  const arrow = createElement("button", "story-item__arrow");
  attachStoryOpen(arrow, story, `阅读中文摘要：${displayTitle(story)}`);
  arrow.append(icon("book-open-text"));
  footer.append(source, date, arrow);
  article.append(footer);

  return article;
}

function renderStories() {
  const stories = filteredStories();
  const visible = stories.slice(0, state.visible);
  dom.storyGrid.replaceChildren(...visible.map(buildStoryCard));
  dom.storyGrid.hidden = stories.length === 0;
  dom.emptyState.hidden = stories.length !== 0;
  dom.visibleCount.textContent = `${stories.length} 条动态`;
  dom.loadStatus.textContent = stories.length ? `已显示 ${visible.length} / ${stories.length}` : "";
  dom.loadMore.parentElement.classList.toggle("is-complete", visible.length >= stories.length);
  refreshIcons(dom.storyGrid);
}

function updateFilterUi() {
  for (const button of dom.categoryFilters.querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.category === state.category));
  }
  for (const button of dom.categoryPulse.querySelectorAll("button")) {
    button.classList.toggle("is-active", button.dataset.category === state.category);
  }
  syncUrl();
}

function setCategory(category) {
  state.category = category;
  state.visible = PAGE_SIZE;
  updateFilterUi();
  renderStories();
  dom.newsDesk.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
}

function syncUrl() {
  const params = new URLSearchParams();
  if (state.category !== "all") params.set("category", state.category);
  if (state.query.trim()) params.set("q", state.query.trim());
  if (state.sort !== "score") params.set("sort", state.sort);
  const query = params.toString();
  history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
}

function readUrlState() {
  const params = new URLSearchParams(location.search);
  const category = params.get("category");
  const validCategories = new Set(["all", ...state.data.categories.map((item) => item.id)]);
  if (category && validCategories.has(category)) state.category = category;
  state.query = params.get("q") || "";
  if (params.get("sort") === "date") state.sort = "date";
  dom.searchInput.value = state.query;
  dom.searchClear.hidden = !state.query;
  for (const button of dom.sortButtons) button.setAttribute("aria-pressed", String(button.dataset.sort === state.sort));
}

function bindEvents() {
  let searchTimer;
  dom.searchInput.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.query = dom.searchInput.value;
      state.visible = PAGE_SIZE;
      dom.searchClear.hidden = !state.query;
      updateFilterUi();
      renderStories();
    }, 90);
  });

  dom.searchClear.addEventListener("click", () => {
    dom.searchInput.value = "";
    dom.searchClear.hidden = true;
    state.query = "";
    state.visible = PAGE_SIZE;
    updateFilterUi();
    renderStories();
    dom.searchInput.focus();
  });

  for (const button of dom.sortButtons) {
    button.addEventListener("click", () => {
      state.sort = button.dataset.sort;
      state.visible = PAGE_SIZE;
      for (const candidate of dom.sortButtons) candidate.setAttribute("aria-pressed", String(candidate === button));
      updateFilterUi();
      renderStories();
    });
  }

  dom.loadMore.addEventListener("click", () => {
    state.visible += PAGE_SIZE;
    renderStories();
  });

  dom.resetFilters.addEventListener("click", () => {
    state.category = "all";
    state.query = "";
    state.sort = "score";
    state.visible = PAGE_SIZE;
    dom.searchInput.value = "";
    dom.searchClear.hidden = true;
    for (const button of dom.sortButtons) button.setAttribute("aria-pressed", String(button.dataset.sort === "score"));
    updateFilterUi();
    renderStories();
  });

  dom.readerClose.addEventListener("click", closeStory);
  dom.reader.addEventListener("click", (event) => {
    if (event.target === dom.reader) closeStory();
  });
  dom.reader.addEventListener("close", () => {
    document.body.classList.remove("reader-open");
    if (location.hash.startsWith("#story-")) {
      history.replaceState(null, "", `${location.pathname}${location.search}`);
    }
  });

  const theme = localStorage.getItem("infra-daily-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(theme || (prefersDark ? "dark" : "light"));
  dom.themeToggle.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("infra-daily-theme", next);
  });
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  dom.themeToggle.replaceChildren(icon(theme === "dark" ? "sun" : "moon"));
  dom.themeToggle.setAttribute("aria-label", theme === "dark" ? "切换到浅色主题" : "切换到深色主题");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0e1210" : "#f3f4ef");
  refreshIcons(dom.themeToggle);
}

function populateStaticChrome() {
  dom.nextSync.textContent = nextSyncLabel();
  dom.editionDate.textContent = formatEditionDate(state.data.generatedAt);
  dom.updatedAt.textContent = formatUpdatedAt(state.data.generatedAt);
  dom.statStories.textContent = String(state.data.stats.stories).padStart(2, "0");
  dom.statFresh.textContent = String(state.data.stats.fresh24h).padStart(2, "0");
  dom.statSources.textContent = `${state.data.stats.sourcesOnline}/${state.data.stats.sourcesMonitored}`;
  dom.tickerStory.textContent = state.data.stories.slice(0, 3).map(displayTitle).join("  ///  ");
}

function renderAll() {
  const stories = state.data.stories;
  renderLead(stories[0]);
  renderTopStories(stories.slice(1, 5));
  renderPulse();
  renderSources();
  renderFilters();
  readUrlState();
  updateFilterUi();
  renderStories();
  const linkedId = location.hash.match(/^#story-(.+)$/)?.[1];
  const linkedStory = linkedId ? stories.find((story) => story.id === linkedId) : null;
  if (linkedStory) openStory(linkedStory, { updateHash: false });
}

function showLoadError(error) {
  console.error(error);
  dom.leadTitle.textContent = "新闻快照暂时无法读取";
  dom.leadSummary.textContent = "页面已经加载，但数据文件暂时不可用。请稍后刷新，或直接访问 GitHub 仓库查看采集状态。";
  dom.leadLens.textContent = "采集任务每天北京时间 08:30 自动运行。";
  dom.leadLink.replaceChildren(createElement("span", "", "查看运行状态"));
  dom.leadLink.onclick = () => window.open("https://github.com/GJWu-zyx/ai-infra-daily/actions", "_blank", "noopener");
  dom.leadSource.textContent = "SYSTEM";
  dom.leadCategory.textContent = "OFFLINE";
  dom.leadCategory.removeAttribute("data-category");
}

async function init() {
  const ids = {
    nextSync: "next-sync",
    tickerStory: "ticker-story",
    themeToggle: "theme-toggle",
    editionDate: "edition-date",
    updatedAt: "updated-at",
    statStories: "stat-stories",
    statFresh: "stat-fresh",
    statSources: "stat-sources",
    leadMedia: "lead-media",
    leadCategory: "lead-category",
    leadFormat: "lead-format",
    leadSource: "lead-source",
    leadTime: "lead-time",
    leadTitle: "lead-title",
    leadSummary: "lead-summary",
    leadLens: "lead-lens",
    leadLink: "lead-link",
    topStories: "top-stories",
    categoryPulse: "category-pulse",
    sourceWatch: "source-watch",
    sourceSummary: "source-summary",
    newsDesk: "news-desk",
    visibleCount: "visible-count",
    searchInput: "story-search",
    searchClear: "search-clear",
    categoryFilters: "category-filters",
    storyGrid: "story-grid",
    emptyState: "empty-state",
    resetFilters: "reset-filters",
    loadMore: "load-more",
    loadStatus: "load-status",
    reader: "story-reader",
    readerClose: "reader-close",
    readerMedia: "reader-media",
    readerMeta: "reader-meta",
    readerTitle: "reader-title",
    readerOriginal: "reader-original",
    readerSummary: "reader-summary",
    readerPoints: "reader-points",
    readerSource: "reader-source",
    readerOriginalLink: "reader-original-link"
  };
  for (const [key, id] of Object.entries(ids)) dom[key] = document.getElementById(id);
  dom.sortButtons = [...document.querySelectorAll("[data-sort]")];

  bindEvents();
  refreshIcons();

  try {
    const response = await fetch("./data/news.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`News snapshot returned HTTP ${response.status}`);
    state.data = await response.json();
    populateStaticChrome();
    renderAll();
  } catch (error) {
    showLoadError(error);
  }
}

init();
