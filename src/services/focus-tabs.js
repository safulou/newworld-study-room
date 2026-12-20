import { FocusTimer } from "./focus-timer.js";

export const FOCUS_KEY = "newworld-study-room:focus:v1";
const LEASE_MS = 4000;
const fields = [
  "focusMinutes",
  "shortBreakMinutes",
  "longBreakMinutes",
  "mode",
  "minutes",
  "cycleRound",
  "completedRounds",
];

function snapshot(timer) {
  return Object.fromEntries(fields.map((key) => [key, timer[key]]));
}

function valid(s) {
  const within = (value, min, max) => Number.isFinite(value) && value >= min && value <= max;
  return (
    s &&
    s.version === 1 &&
    typeof s.revision === "string" &&
    typeof s.session === "string" &&
    s.session.length > 0 &&
    ["focus", "shortBreak", "longBreak"].includes(s.mode) &&
    within(s.minutes, 1, 120) &&
    within(s.focusMinutes, 5, 120) &&
    within(s.shortBreakMinutes, 1, 30) &&
    within(s.longBreakMinutes, 5, 60) &&
    Number.isInteger(s.cycleRound) &&
    within(s.cycleRound, 1, 4) &&
    Number.isSafeInteger(s.completedRounds) &&
    s.completedRounds >= 0 &&
    within(s.left, 0, 7200000) &&
    within(s.deadline, 0, Number.MAX_SAFE_INTEGER) &&
    within(s.lease, 0, Number.MAX_SAFE_INTEGER) &&
    typeof s.owner === "string"
  );
}

// 每次持鎖只做同步讀取、轉移與寫入。分頁休眠時不持有 Web Lock。
export class FocusTabs {
  constructor(timer, { storage, locks, now = Date.now, uuid = () => crypto.randomUUID(), warn = () => {} } = {}) {
    this.timer = timer;
    this.now = now;
    this.uuid = uuid;
    this.id = uuid();
    this.warn = warn;
    this.revision = null;
    this.active = true;
    this.initial = this.fresh(timer);
    try {
      this.storage = storage ?? window.localStorage;
      this.locks = locks ?? navigator.locks;
      if (!this.locks?.request) this.degrade();
    } catch {
      this.degrade();
    }
  }

  fresh(timer) {
    return {
      ...snapshot(timer),
      version: 1,
      revision: "",
      session: "session_" + this.uuid(),
      deadline: 0,
      left: timer.remaining * 1000,
      owner: "",
      lease: 0,
    };
  }

  degrade() {
    if (this.local) return;
    // 不複製無法確認歸屬的倒數。仍可在本頁計時，但不授予完成獎勵。
    this.local = this.fresh(this.timer);
    this.local.left = this.timer.minutes * 60000;
    this.render(this.local, this.now());
    this.warn();
  }

  bind() {
    const refresh = () => {
      if (!this.pending && this.active) {
        this.pending = this.run().finally(() => {
          this.pending = null;
        });
      }
    };
    const changed = (event) => {
      if (event.key === FOCUS_KEY || event.key === null) refresh();
    };
    window.addEventListener("storage", changed);
    window.addEventListener("pagehide", () => this.hide());
    window.addEventListener("pageshow", () => {
      this.active = true;
      refresh();
    });
    document.addEventListener("visibilitychange", refresh);
    window.setInterval(refresh, 500);
    refresh();
  }

  hide() {
    this.active = false;
    return this.run("release");
  }

  async run(command, arg, expected = this.revision) {
    if (this.local) return this.step(command, arg, expected);
    try {
      return await this.locks.request(FOCUS_KEY, () => this.step(command, arg, expected));
    } catch {
      this.degrade();
    }
  }

  step(command, arg, expected) {
    const release = command === "release";
    if (release ? this.active : !this.active) return;
    const now = this.now();
    const raw = this.local ? null : this.storage.getItem(FOCUS_KEY);
    if (!this.local && raw === null && this.revision) throw new Error("計時資料遺失");
    const s = this.local ? { ...this.local } : raw === null ? { ...this.initial } : JSON.parse(raw);
    if (!valid(s)) throw new Error("計時資料損壞");

    if (
      command &&
      ![
        "release",
        "toggle",
        "start",
        "pause",
        "reset",
        "syncState",
        "setMode",
        "applySprintPreset",
        "setMinutes",
        "setBreakDurations",
      ].includes(command)
    ) {
      throw new Error("未知的計時操作");
    }
    const mine = s.owner === this.id;
    const free = !s.owner || s.lease <= now || s.lease > now + LEASE_MS;
    if (release) {
      if (mine && s.deadline && !this.local) {
        s.owner = "";
        s.lease = 0;
        this.save(s);
      }
      return;
    }

    // 先解決到期，再處理按鍵。延遲送達的舊按鍵不可套在下一輪。
    if (s.deadline && now >= s.deadline) {
      if (!mine && !free) return this.render(s, now);
      const next = Object.assign(new FocusTimer(), snapshot(s));
      next.advanceMode();
      const ready = this.fresh(next);
      this.save(ready);
      this.render({ ...s, revision: ready.revision, deadline: 0, left: 0, owner: this.id }, now);
      if (!this.local) this.timer.emitComplete(s.session);
      return this.render(ready, now);
    }

    if (command && (expected || "") === s.revision) {
      this.change(s, command, arg, now);
      this.save(s);
    } else if (s.deadline && (free || (mine && s.lease - now <= LEASE_MS / 2))) {
      s.owner = this.id;
      s.lease = now + LEASE_MS;
      this.save(s, !mine);
    }
    this.render(s, now);
  }

  change(s, command, arg, now) {
    if (command === "toggle") command = s.deadline ? "pause" : "start";
    if (command === "pause") {
      if (s.deadline) s.left = Math.min(s.left, s.deadline - now);
      s.deadline = 0;
    } else if (command === "start") {
      if (!s.deadline) s.deadline = now + s.left;
    } else {
      // 沿用 FocusTimer 的設定限制與週期規則，草稿不啟動本機 interval。
      const draft = Object.assign(new FocusTimer(), snapshot(s));
      if (command === "syncState") {
        draft.syncState({ ...arg, isRunning: false });
        if (draft.mode !== s.mode) s.session = "session_" + this.uuid();
        s.left = draft.remaining * 1000;
        s.deadline = arg.isRunning ? now + s.left : 0;
      } else {
        const reset =
          command === "reset" ||
          command === "setMode" ||
          command === "applySprintPreset" ||
          (command === "setMinutes" && s.mode === "focus") ||
          (command === "setBreakDurations" && s.mode !== "focus");
        draft[command](arg);
        if (reset) Object.assign(s, this.fresh(draft));
      }
      Object.assign(s, snapshot(draft));
    }
    s.owner = s.deadline ? this.id : "";
    s.lease = s.deadline ? now + LEASE_MS : 0;
  }

  save(s, revise = true) {
    if (revise) s.revision = this.uuid();
    if (!valid(s)) throw new Error("計時資料無效");
    if (this.local) this.local = s;
    else {
      const raw = JSON.stringify(s);
      this.storage.setItem(FOCUS_KEY, raw);
      if (this.storage.getItem(FOCUS_KEY) !== raw) throw new Error("計時資料未儲存");
    }
    this.revision = s.revision;
  }

  render(s, now) {
    this.revision = s.revision;
    const left = s.deadline ? Math.max(0, Math.min(s.left, s.deadline - now)) : s.left;
    this.timer.displayShared(snapshot(s), Math.ceil(left / 1000), Boolean(s.deadline), !s.owner || s.owner === this.id);
  }
}
