// 統一輸入驗證、資料遷移清洗與純文字 DOM 渲染工具（以 textContent／setAttribute 建立節點）
import { cleanText } from "./gift-card.js";
import { VALID_COMPLETION_CHIMES } from "../state/store.js";

const VALID_FOCUS_CATEGORIES = new Set(["dev", "read", "write", "design", "review"]);
const VALID_RATINGS = new Set(["flow", "steady", "warmup"]);
const VALID_CHIMES = new Set(VALID_COMPLETION_CHIMES);
const VALID_PLANTS = new Set(["rose", "tulip", "cactus", "succulent", "pine", "sunflower", "lavender", "sakura"]);
const SAFE_KEY_RE = /^[a-zA-Z0-9_-]{1,40}$/;
const SAFE_ID_RE = /^[\w-]{1,80}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MAX_IMPORTED_TASKS = 200;
const MAX_IMPORTED_HISTORY = 1000;
const SVG_NS = "http://www.w3.org/2000/svg";

function isPlainObject(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function clampInt(value, min, max, fallback) {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

function el(doc, tag, className, text) {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = String(text);
  return node;
}

/** 驗證並重建白名單資料遷移包，不合法時回傳 null */
export function sanitizeMigrationBundle(raw) {
  if (!isPlainObject(raw) || raw.app !== "newworld-study-room") return null;
  if (raw.profile !== undefined && !isPlainObject(raw.profile)) return null;
  if (raw.tasks !== undefined && !Array.isArray(raw.tasks)) return null;
  if (raw.history !== undefined && !Array.isArray(raw.history)) return null;

  const clean = {
    app: "newworld-study-room",
    version: 1,
    exportedAt: Number.isFinite(raw.exportedAt) ? raw.exportedAt : Date.now(),
  };

  if (raw.profile) {
    const p = raw.profile;
    const profile = {};
    if (typeof p.roomName === "string") {
      const v = cleanText(p.roomName, 24);
      if (v) profile.roomName = v;
    }
    if (typeof p.nickname === "string") {
      const v = cleanText(p.nickname, 18);
      if (v) profile.nickname = v;
    }
    if (typeof p.minutes === "number" && Number.isFinite(p.minutes)) {
      profile.minutes = clampInt(p.minutes, 1, 180, 25);
    }
    if (typeof p.shortBreakMinutes === "number" && Number.isFinite(p.shortBreakMinutes)) {
      profile.shortBreakMinutes = clampInt(p.shortBreakMinutes, 1, 60, 5);
    }
    if (typeof p.longBreakMinutes === "number" && Number.isFinite(p.longBreakMinutes)) {
      profile.longBreakMinutes = clampInt(p.longBreakMinutes, 1, 90, 15);
    }
    if (typeof p.completionChime === "string" && VALID_CHIMES.has(p.completionChime)) {
      profile.completionChime = p.completionChime;
    }
    if (typeof p.plantType === "string" && VALID_PLANTS.has(p.plantType)) {
      profile.plantType = p.plantType;
    }
    if (typeof p.flowAutopilot === "boolean") {
      profile.flowAutopilot = p.flowAutopilot;
    }
    if (typeof p.windDownAlert === "boolean") {
      profile.windDownAlert = p.windDownAlert;
    }
    clean.profile = profile;
  }

  if (Array.isArray(raw.tasks)) {
    const tasks = [];
    for (const item of raw.tasks.slice(0, MAX_IMPORTED_TASKS)) {
      if (!isPlainObject(item)) continue;
      const id = typeof item.id === "string" && SAFE_ID_RE.test(item.id) ? item.id : "";
      const title = typeof item.title === "string" ? cleanText(item.title, 120) : "";
      if (!id || !title) continue;
      if (item.completed !== undefined && typeof item.completed !== "boolean") continue;
      tasks.push({
        id,
        title,
        completed: item.completed === true,
        pomodoros: clampInt(item.pomodoros, 0, 999, 0),
        targetPomodoros: clampInt(item.targetPomodoros, 1, 20, 2),
        createdAt: typeof item.createdAt === "string" ? cleanText(item.createdAt, 40) : "",
      });
    }
    clean.tasks = tasks;
  }

  if (Array.isArray(raw.history)) {
    const history = [];
    for (const entry of raw.history.slice(0, MAX_IMPORTED_HISTORY)) {
      if (!isPlainObject(entry)) continue;
      const id = typeof entry.id === "string" && SAFE_ID_RE.test(entry.id) ? entry.id : "";
      if (!id) continue;
      const rawDate = typeof entry.date === "string" ? entry.date.trim() : "";
      const date = ISO_DATE_RE.test(rawDate) ? rawDate : "";
      const timestamp = typeof entry.timestamp === "string" ? cleanText(entry.timestamp, 40) : "";
      const plantHarvested =
        typeof entry.plantHarvested === "string" && SAFE_KEY_RE.test(entry.plantHarvested)
          ? entry.plantHarvested
          : "rose";
      const taskId = typeof entry.taskId === "string" && SAFE_ID_RE.test(entry.taskId) ? entry.taskId : null;
      const taskTitle = typeof entry.taskTitle === "string" ? cleanText(entry.taskTitle, 60) : "";
      const category = VALID_FOCUS_CATEGORIES.has(entry.category) ? entry.category : "dev";
      const rating = VALID_RATINGS.has(entry.rating) ? entry.rating : "flow";
      const note = typeof entry.note === "string" ? cleanText(entry.note, 100) : "";
      history.push({
        id,
        timestamp,
        date,
        durationMinutes: clampInt(entry.durationMinutes, 1, 240, 25),
        plantHarvested,
        taskId,
        ...(taskTitle ? { taskTitle } : {}),
        category,
        rating,
        note,
      });
    }
    clean.history = history;
  }

  return clean;
}

/** 建立專注時間軸單列 DOM 節點（純 textContent／setAttribute） */
export function buildTimelineItemContent(
  doc,
  {
    datePrefix = "",
    timeStr = "--:--",
    category,
    rating,
    taskTitle = "",
    note = "",
    durationMinutes = 0,
    plantHarvested = "",
    plantEmoji = "🌱",
  },
) {
  const fragment = doc.createDocumentFragment();
  fragment.append(el(doc, "span", "timeline-time", `${datePrefix}${timeStr}`));

  const catBadge = el(doc, "span", "timeline-category-badge");
  if (category?.bg) catBadge.style.background = category.bg;
  if (category?.color) catBadge.style.color = category.color;
  catBadge.append(el(doc, "span", "", category?.icon || ""), el(doc, "span", "", category?.label || ""));
  fragment.append(catBadge);

  const ratingBtn = el(doc, "button", "timeline-rating", rating?.icon || "");
  ratingBtn.type = "button";
  const ratLabel = rating?.label || "";
  ratingBtn.title = `心流狀態：${ratLabel} (點擊切換)`;
  ratingBtn.setAttribute("aria-label", `切換心流狀態：${ratLabel}`);
  fragment.append(ratingBtn);

  const displayTitle = taskTitle || "自主專注";
  const titleEl = el(doc, "span", "timeline-task-title", displayTitle);
  titleEl.title = displayTitle;
  fragment.append(titleEl);

  let noteEl = null;
  if (note) {
    noteEl = el(doc, "span", "timeline-note", note);
    noteEl.title = note;
    fragment.append(noteEl);
  }

  fragment.append(el(doc, "span", "timeline-duration", `${durationMinutes}m`));

  const plantEl = el(doc, "span", "timeline-plant", plantEmoji);
  plantEl.title = `收穫 ${plantHarvested || "植物"}`;
  fragment.append(plantEl);

  return { fragment, ratingBtn, noteEl };
}

/** 建立雙耳節律標籤內容（純 textContent） */
export function buildBinauralLabelFragment(doc, diffVal, bandInfo) {
  const fragment = doc.createDocumentFragment();
  const safeDiff = typeof diffVal === "number" && Number.isFinite(diffVal) ? diffVal : 10;
  fragment.append(doc.createTextNode("節律: "));
  fragment.append(el(doc, "strong", "", `${safeDiff.toFixed(1)} Hz`));
  fragment.append(doc.createTextNode(` · ${bandInfo?.icon || ""} ${bandInfo?.band || ""} (${bandInfo?.desc || ""})`));
  return fragment;
}

/** 建立單軌音景混音列 DOM 節點（純 textContent／setAttribute） */
export function buildMixerTrackElement(doc, { trackId, trackName, vol, panPercent, panText, binaural = null }) {
  const safeTrackId = String(trackId || "");
  const safeTrackName = String(trackName || safeTrackId);
  const safeVol = clampInt(vol, 0, 100, 0);
  const safePan = clampInt(panPercent, -100, 100, 0);

  const trackEl = el(doc, "div", "ambient-mixer-track");
  trackEl.dataset.track = safeTrackId;

  const trackRow = el(doc, "div", "mixer-track-row");
  const nameEl = el(doc, "span", "mixer-track-name", safeTrackName);
  nameEl.title = safeTrackName;

  const volSlider = el(doc, "input", "mixer-track-slider");
  volSlider.type = "range";
  volSlider.min = "0";
  volSlider.max = "100";
  volSlider.step = "1";
  volSlider.value = String(safeVol);
  volSlider.setAttribute("aria-label", `${safeTrackName} 軌道音量`);

  const valEl = el(doc, "span", "mixer-track-value", `${safeVol}%`);
  trackRow.append(nameEl, volSlider, valEl);
  trackEl.append(trackRow);

  const panRow = el(doc, "div", "mixer-pan-row");
  panRow.append(el(doc, "span", "mixer-pan-label", `方位: ${panText}`));

  const panControls = el(doc, "div", "mixer-pan-controls");
  panControls.append(el(doc, "span", "mixer-pan-indicator", "L"));

  const panSlider = el(doc, "input", "mixer-track-pan-slider");
  panSlider.type = "range";
  panSlider.min = "-100";
  panSlider.max = "100";
  panSlider.step = "5";
  panSlider.value = String(safePan);
  panSlider.setAttribute("aria-label", `${safeTrackName} 聲道左右音場方位`);

  panControls.append(panSlider, el(doc, "span", "mixer-pan-indicator", "R"));
  panRow.append(panControls);
  trackEl.append(panRow);

  if (binaural) {
    const bRow = el(doc, "div", "mixer-binaural-row");
    const bLabel = el(doc, "span", "mixer-binaural-label");
    bLabel.append(buildBinauralLabelFragment(doc, binaural.diff, binaural.band));

    const bControls = el(doc, "div", "mixer-binaural-controls");
    const freqSlider = el(doc, "input", "mixer-track-freq-slider");
    freqSlider.type = "range";
    freqSlider.min = "1";
    freqSlider.max = "45";
    freqSlider.step = "0.5";
    freqSlider.value = String(binaural.diff);
    freqSlider.setAttribute("aria-label", `${safeTrackName} 雙耳節律頻率微調`);
    bControls.append(freqSlider);

    bRow.append(bLabel, bControls);
    trackEl.append(bRow);
  }

  return trackEl;
}

/** 建立領域佔比列 DOM 節點 */
export function buildCategoryBreakdownRow(doc, cat) {
  const row = el(doc, "div", "category-breakdown-row");
  const meta = el(doc, "div", "category-row-meta");
  const label = el(doc, "span", "category-row-label");
  label.append(el(doc, "span", "", cat.icon || ""), el(doc, "span", "", cat.label || ""));
  meta.append(label, el(doc, "span", "category-row-stats", `${cat.minutes} 分鐘 · ${cat.percent}%`));

  const barBg = el(doc, "div", "category-bar-bg");
  const barFill = el(doc, "div", "category-bar-fill");
  barFill.style.width = `${clampInt(cat.percent, 0, 100, 0)}%`;
  if (cat.color) barFill.style.background = cat.color;
  barBg.append(barFill);

  row.append(meta, barBg);
  return row;
}

/** 建立每小時專注分佈 SVG 條狀圖節點 */
export function buildHourlyChartBars(doc, dist) {
  const fragment = doc.createDocumentFragment();
  const maxVal = Math.max(...dist.hours, 1);
  const chartHeight = 44;

  dist.hours.forEach((minutes, h) => {
    const isPeak = dist.peakMinutes > 0 && h === dist.peakHour;
    const barHeight = minutes > 0 ? Math.max(4, Math.round((minutes / maxVal) * chartHeight)) : 2;
    const x = h * 10 + 1.5;
    const y = 50 - barHeight;
    const hourLabel = `${String(h).padStart(2, "0")}:00`;
    const tooltip = `${hourLabel} - ${minutes} 分鐘專注`;

    const rect = doc.createElementNS(SVG_NS, "rect");
    rect.setAttribute("class", isPeak ? "hourly-bar peak" : "hourly-bar");
    rect.setAttribute("x", String(x));
    rect.setAttribute("y", String(y));
    rect.setAttribute("width", "7");
    rect.setAttribute("height", String(barHeight));
    rect.setAttribute("rx", "1.5");

    const title = doc.createElementNS(SVG_NS, "title");
    title.textContent = tooltip;
    rect.append(title);
    fragment.append(rect);
  });

  return fragment;
}

/** 建立植物圖鑑分頁 DOM 內容 */
export function buildPlantsViewContent(doc, { floraTier, pressedPetals, plants }) {
  const fragment = doc.createDocumentFragment();

  const card = el(doc, "div", "pressed-flora-scrapbook-card");
  card.append(el(doc, "div", "pressed-flora-stamp", "🌸"));

  const info = el(doc, "div", "pressed-flora-info");
  const titleRow = el(doc, "div", "pressed-flora-title-row");
  titleRow.append(
    el(doc, "span", "pressed-flora-title", `落英花押 · 壓花手作集（${floraTier.title}）`),
    el(doc, "span", "pressed-flora-badge", floraTier.badge),
  );
  info.append(
    titleRow,
    el(doc, "div", "pressed-flora-desc", "輕觸花園中隨微風飄落的花瓣落葉，拾起專屬於你的四季心流時光印記。"),
  );

  const countPill = el(doc, "div", "pressed-flora-count-pill");
  countPill.append(
    el(doc, "div", "pressed-flora-num", String(pressedPetals)),
    el(doc, "span", "pressed-flora-unit", "瓣壓花收藏"),
  );
  card.append(info, countPill);
  fragment.append(card);

  const grid = el(doc, "div", "plant-grid");
  for (const p of plants) {
    const pCard = el(doc, "div", `plant-card ${p.unlocked ? "unlocked" : "locked"}`);
    pCard.append(el(doc, "div", "plant-card-icon", p.icon || ""));

    const body = el(doc, "div", "plant-card-body");
    const pTitleRow = el(doc, "div", "plant-card-title-row");
    pTitleRow.append(
      el(doc, "span", "plant-card-name", p.name || ""),
      el(doc, "span", "plant-card-status", p.unlocked ? "已綻放" : "未解鎖"),
    );
    body.append(
      pTitleRow,
      el(doc, "div", "plant-card-lang", `花語：${p.flowerLanguage || p.language || ""}`),
      el(doc, "div", "plant-card-desc", p.description || ""),
    );

    const stats = el(doc, "div", "plant-card-stats");
    const countSpan = el(doc, "span");
    countSpan.append(
      doc.createTextNode("採收次數："),
      el(doc, "strong", "", String(p.harvestCount || 0)),
      doc.createTextNode(" 次"),
    );
    stats.append(countSpan);
    if (p.firstUnlockedDate) {
      stats.append(el(doc, "span", "", `初次綻放：${p.firstUnlockedDate}`));
    }
    body.append(stats);

    if (p.unlocked) {
      const actions = el(doc, "div", "plant-card-actions");
      const btn = el(doc, "button", "btn-create-bookmark-mini", "🔖 製作草木書籤");
      btn.type = "button";
      btn.dataset.plantKey = String(p.id || "");
      btn.title = "將此植物壓花製成手作草木書籤並匯出";
      actions.append(btn);
      body.append(actions);
    }

    pCard.append(body);
    grid.append(pCard);
  }
  fragment.append(grid);
  return fragment;
}

/** 建立成就徽章分頁 DOM 內容 */
export function buildBadgesViewContent(doc, badges) {
  const grid = el(doc, "div", "badge-grid");
  for (const b of badges) {
    const bCard = el(doc, "div", `badge-card ${b.unlocked ? "unlocked" : "locked"}`);
    bCard.append(el(doc, "div", "badge-icon", b.icon || ""));

    const body = el(doc, "div", "badge-body");
    const titleRow = el(doc, "div", "badge-title-row");
    titleRow.append(el(doc, "span", "badge-name", b.name || ""));

    const tags = el(doc, "div", "badge-tags");
    if (b.category) tags.append(el(doc, "span", "badge-category-tag", b.category));
    const safeRarity = typeof b.rarity === "string" && SAFE_KEY_RE.test(b.rarity) ? b.rarity : "";
    tags.append(el(doc, "span", safeRarity ? `badge-rarity ${safeRarity}` : "badge-rarity", b.rarity || ""));
    titleRow.append(tags);

    body.append(titleRow, el(doc, "div", "badge-desc", b.description || ""));

    if (b.unlocked && b.unlockedAt) {
      body.append(el(doc, "div", "badge-meta", `達成時間：${new Date(b.unlockedAt).toLocaleDateString()}`));
    } else if (b.progressText) {
      const wrap = el(doc, "div", "badge-progress-wrap");
      wrap.title = String(b.progressText);
      const bar = el(doc, "div", "badge-progress-bar");
      const fill = el(doc, "div", "badge-progress-fill");
      fill.style.width = `${clampInt(b.progressPercent, 0, 100, 0)}%`;
      bar.append(fill);
      wrap.append(bar, el(doc, "span", "badge-progress-text", b.progressText));
      body.append(wrap);
    }

    bCard.append(body);
    grid.append(bCard);
  }
  return grid;
}

/** 建立空贈禮狀態卡片 DOM 節點 */
export function buildEmptyGiftsCard(doc) {
  const card = el(doc, "div", "empty-gifts-card");
  card.append(
    el(doc, "div", "empty-gifts-icon", "📬"),
    el(doc, "div", "empty-gifts-title", "尚無書伴贈禮"),
    el(doc, "p", "empty-gifts-desc", "在連線自習室與同伴一同專注，完成專注後可將草木書籤空中贈送給彼此！"),
  );
  return card;
}
