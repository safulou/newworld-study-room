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
  });
