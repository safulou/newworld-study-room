"use strict";
const $ = (id) => document.getElementById(id),
  out = $("out"),
  value = (id) => $(id).value.trim();
function el(tag, text, parent) {
  const x = document.createElement(tag);
  if (text != null) x.textContent = String(text);
  if (parent) parent.append(x);
  return x;
}
function box(title) {
  const x = el("article", null, out);
  el("h2", title, x);
  return x;
}
function table(p, headers, rows) {
  const d = el("div", null, p);
  d.className = "scroll";
  const t = el("table", null, d);
  for (const row of [headers, ...rows]) {
    const r = el("tr", null, t);
    for (const x of row) {
      const c = el(row === headers ? "th" : "td", null, r);
      if (x instanceof Node) c.append(x);
      else c.textContent = x ?? "—";
    }
  }
}
function need(ok, msg = "請確認輸入格式與欄位") {
  if (!ok) throw Error(msg);
}
function reset() {
  delete out.dataset.fgCount;
  out.replaceChildren();
  $("notice").textContent = "";
}
async function guard(fn) {
  $("notice").textContent = "";
  try {
    await fn();
  } catch (e) {
    $("notice").textContent = e instanceof SyntaxError ? "無法解析，請檢查檔案格式" : e.message;
  }
}
function number(x, min = 0, max = 1e12) {
  need(x !== null && String(x).trim() !== "" && Number.isFinite(+x) && +x >= min && +x <= max, "數字超出允許範圍");
  return +x;
}

function localDay(d) {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}
function report() {
  reset();
  const data = JSON.parse(localStorage.getItem("newworld_study_stats_v1") || "[]");
  const rows = Array.isArray(data) ? data : data?.history;
  need(Array.isArray(rows), "無法讀取自習紀錄");
  const now = new Date();
  const previous = new Set();
  let before = 0;
  for (let i = 7; i < 14; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    previous.add(localDay(d));
  }
  const days = new Map();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    days.set(localDay(d), 0);
  }
  const periods = { 凌晨: 0, 上午: 0, 下午: 0, 晚間: 0, 時段不明: 0 };
  for (const row of rows) {
    if (previous.has(row?.date) && Number.isFinite(row.durationMinutes) && row.durationMinutes > 0)
      before += row.durationMinutes;
    if (!days.has(row?.date) || !Number.isFinite(row.durationMinutes) || row.durationMinutes <= 0) continue;
    days.set(row.date, days.get(row.date) + row.durationMinutes);
    const h = new Date(row.timestamp).getHours();
    periods[["凌晨", "上午", "下午", "晚間"][Math.floor(h / 6)] || "時段不明"] += row.durationMinutes;
  }
  const values = [...days.values()];
  const total = (a) => Math.round(a.reduce((s, t) => s + t, 0));
  const week = total(values.slice(-(now.getDay() || 7)));
  const goal = number(value("goal"), 1, 10080),
    left = number(value("left"), 1, 500);
  need(Number.isInteger(left), "請填整數次數");
  const remain = Math.max(0, goal - week);
  const diff = total(values) - Math.round(before);
  const activity = box("前七天 " + Math.round(before) + " 分鐘");
  el(
    "p",
    "較前七天 " + (diff >= 0 ? "+" : "") + diff + " 分鐘 · 近七天活躍 " + values.filter((v) => v > 0).length + " 天",
    activity,
  );
  const p = box("本週累積 " + week + " 分鐘");
  out.dataset.fgCount = String(Math.ceil(remain));
  el("p", remain ? "尚需 " + remain + " 分鐘，每次安排 " + Math.ceil(remain / left) + " 分鐘" : "本週目標已達成", p);
  table(box("近七天共 " + total(values) + " 分鐘"), ["日期", "分鐘"], [...days]);
  table(box("近七天時段比較"), ["開始時間", "分鐘"], Object.entries(periods));
}
$("go").onclick = () => guard(report);
guard(report);

const estimate = el("button", "按近期時長規劃", $("panel"));
estimate.id = "estimate";
estimate.onclick = () =>
  guard(() => {
    const data = JSON.parse(localStorage.getItem("newworld_study_stats_v1") || "[]");
    const history = Array.isArray(data) ? data : data?.history;
    need(Array.isArray(history), "無法讀取紀錄");
    const now = new Date();
    const dates = [];
    for (let i = 0; i < 14; i++) {
      const day = new Date(now);
      day.setDate(day.getDate() - i);
      dates.push(localDay(day));
    }
    const recent = history.filter(
      (x) => dates.includes(x?.date) && Number.isFinite(x.durationMinutes) && x.durationMinutes > 0,
    );
    need(recent.length, "需要近十四天的自習紀錄");
    const lengths = recent.map((x) => x.durationMinutes).sort((a, b) => a - b);
    const middle = Math.floor(lengths.length / 2);
    const typical = (lengths[middle] + lengths[Math.floor((lengths.length - 1) / 2)]) / 2;
    const week = dates.slice(0, now.getDay() || 7);
    const done = Math.round(recent.filter((x) => week.includes(x.date)).reduce((s, x) => s + x.durationMinutes, 0));
    const left = Math.max(0, number(value("goal"), 1, 10080) - done);
    $("left").value = String(Math.min(500, Math.max(1, Math.ceil(left / typical))));
    report();
    el(
      "p",
      "最近 " + recent.length + " 次自習中位數 " + typical + " 分鐘，建議剩餘 " + (left ? $("left").value : 0) + " 次",
      out,
    );
  }); // Only a count and timestamps leave this tool, after an explicit user action.
(() => {
  const project = "newworld-study-room";
  const output = document.getElementById("out");
  const card = document.createElement("details");
  card.id = "fg-reminders";
  card.className = "box";
  card.innerHTML = `<summary>本週尚需學習分鐘 · <span id="fg-total">等待分析</span></summary>
    <p>四大將 EW 可在背景讀取摘要。只分享專案代號、數量與時間。請使用專用本機資料夾。連接只在本頁有效，不會重新抓取原始資料。</p>
    <label>提醒時間 <select id="fg-delay"><option value="0">立即</option><option value="15">15 分鐘後</option><option value="60">1 小時後</option><option value="1440">明天此時</option></select></label>
    <button type="button" id="fg-export">下載提醒摘要</button>
    <button type="button" id="fg-link">連接提醒資料夾</button>
    <button type="button" id="fg-stop" disabled>停止同步並解除</button>
    <p role="status" id="fg-status">未連接。也可以下載摘要放入 EW 指定的資料夾，7 天後失效。</p>`;
  output.before(card);
  const field = (id) => card.querySelector("#fg-" + id);
  const status = (text) => {
    field("status").textContent = text;
  };
  let folder, filename, last, timer;
  let writes = Promise.resolve();
  function count() {
    const raw = output.dataset.fgCount;
    return raw && /^\d{1,6}$/.test(raw) ? Number(raw) : null;
  }
  function record(n) {
    const at = Date.now();
    return JSON.stringify({
      version: 1,
      project,
      count: n,
      at,
      due: at + (n ? Number(field("delay").value) * 60000 : 0),
    });
  }
  function publish(n, closing = false) {
    const dest = folder,
      key = filename,
      body = record(n);
    writes = writes
      .then(async () => {
        const file = await dest.getFileHandle(key, { create: true });
        const stream = await file.createWritable();
        try {
          await stream.write(body);
          await stream.close();
        } catch (err) {
          await stream.abort().catch(() => {});
          throw err;
        }
        if (dest === folder)
          status(closing ? "已解除並停止同步" : "已更新本機摘要 · " + new Date().toLocaleTimeString());
      })
      .catch(() => {
        if (dest === folder) {
          last = undefined;
          status(closing ? "未能解除舊摘要，請手動移除 " + key : "無法寫入。請確認資料夾權限，或停止後重新連接。");
        }
      });
    return writes;
  }
  function refresh() {
    const n = count();
    field("total").textContent = n === null ? "等待分析" : String(n);
    field("export").disabled = n === null;
    field("link").disabled = !!folder || n === null;
    clearTimeout(timer);
    if (!folder || n === null || n === last) return;
    timer = setTimeout(() => {
      if (folder && count() === n) {
        last = n;
        publish(n);
      }
    }, 200);
  }
  field("export").onclick = () => {
    if (count() === null) return;
    const link = document.createElement("a");
    link.download = "fg-" + project + ".json";
    link.href = URL.createObjectURL(new Blob([record(count())], { type: "application/json" }));
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 3000);
  };
  field("link").onclick = async () => {
    if (!window.showDirectoryPicker) return status("此瀏覽器請使用下載提醒摘要。");
    try {
      const dest = await window.showDirectoryPicker({ mode: "readwrite" });
      if (folder) return;
      filename = "fg-" + project + "-" + crypto.getRandomValues(new Uint32Array(2)).join("") + ".json";
      folder = dest;
      field("stop").disabled = false;
      last = undefined;
      refresh();
    } catch (err) {
      if (err.name !== "AbortError") status("無法連接，請改用下載。");
    }
  };
  field("stop").onclick = async () => {
    field("stop").disabled = true;
    clearTimeout(timer);
    const done = publish(0, true);
    last = null;
    field("delay").disabled = true;
    observer.disconnect();
    await done;
    folder = null;
    field("delay").disabled = false;
    observe();
  };
  field("delay").onchange = () => {
    last = undefined;
    refresh();
  };
  const observer = new MutationObserver(refresh);
  function observe() {
    observer.observe(output, { attributes: true, attributeFilter: ["data-fg-count"] });
    refresh();
  }
  observe();
})();
