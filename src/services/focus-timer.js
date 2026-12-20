export const SPRINT_PRESETS = {
  classic: {
    id: "classic",
    name: "經典 25/5",
    icon: "🎯",
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
  },
  deep: {
    id: "deep",
    name: "深度 50/10",
    icon: "🌊",
    focusMinutes: 50,
    shortBreakMinutes: 10,
    longBreakMinutes: 20,
  },
  sprint: {
    id: "sprint",
    name: "衝刺 15/3",
    icon: "⚡",
    focusMinutes: 15,
    shortBreakMinutes: 3,
    longBreakMinutes: 10,
  },
  ultradian: {
    id: "ultradian",
    name: "超晝夜 90/20",
    icon: "🌌",
    focusMinutes: 90,
    shortBreakMinutes: 20,
    longBreakMinutes: 30,
  },
};

export class FocusTimer extends EventTarget {
  constructor(minutes = 25) {
    super();
    this.focusMinutes = Math.max(5, Math.min(120, Number(minutes) || 25));
    this.shortBreakMinutes = 5;
    this.longBreakMinutes = 15;
    this.mode = "focus"; // "focus" | "shortBreak" | "longBreak"
    this.minutes = this.focusMinutes;
    this.remaining = this.minutes * 60;
    this.cycleRound = 1;
    this.completedRounds = 0;
    this.interval = null;
  }

  setMinutes(minutes) {
    this.focusMinutes = Math.max(5, Math.min(120, Number(minutes) || 25));
    if (this.mode === "focus") {
      this.minutes = this.focusMinutes;
      this.reset();
    }
  }

  applySprintPreset(presetKey) {
    const preset = SPRINT_PRESETS[presetKey];
    if (!preset) return null;
    this.focusMinutes = preset.focusMinutes;
    this.shortBreakMinutes = preset.shortBreakMinutes;
    this.longBreakMinutes = preset.longBreakMinutes;
    if (this.mode === "focus") {
      this.minutes = this.focusMinutes;
    } else if (this.mode === "shortBreak") {
      this.minutes = this.shortBreakMinutes;
    } else if (this.mode === "longBreak") {
      this.minutes = this.longBreakMinutes;
    }
    this.reset();
    this.emitModeChange();
    return preset;
  }

  setBreakDurations({ shortBreak = 5, longBreak = 15 } = {}) {
    this.shortBreakMinutes = Math.max(1, Math.min(30, Number(shortBreak) || 5));
    this.longBreakMinutes = Math.max(5, Math.min(60, Number(longBreak) || 15));
    if (this.mode === "shortBreak") {
      this.minutes = this.shortBreakMinutes;
      this.reset();
    } else if (this.mode === "longBreak") {
      this.minutes = this.longBreakMinutes;
      this.reset();
    }
  }

  setMode(mode, customMinutes = null) {
    const validModes = ["focus", "shortBreak", "longBreak"];
    this.mode = validModes.includes(mode) ? mode : "focus";

    if (this.mode === "focus") {
      this.minutes = Math.max(5, Math.min(120, Number(customMinutes) || this.focusMinutes));
    } else if (this.mode === "shortBreak") {
      this.minutes = Math.max(1, Math.min(30, Number(customMinutes) || this.shortBreakMinutes));
    } else if (this.mode === "longBreak") {
      this.minutes = Math.max(5, Math.min(60, Number(customMinutes) || this.longBreakMinutes));
    }

    this.reset();
    this.emitModeChange();
  }

  emitModeChange() {
    const detail = {
      mode: this.mode,
      minutes: this.minutes,
      cycleRound: this.cycleRound,
      completedRounds: this.completedRounds,
    };
    this.dispatchEvent(new CustomEvent("modechange", { detail }));
    this.dispatchEvent(new CustomEvent("mode-change", { detail }));
  }

  syncState({ mode, remaining, isRunning, cycleRound }) {
    const validModes = ["focus", "shortBreak", "longBreak"];
    const newMode = validModes.includes(mode) ? mode : this.mode;
    const modeChanged = newMode !== this.mode;
    this.mode = newMode;
    if (this.mode === "focus") this.minutes = this.focusMinutes;
    else if (this.mode === "shortBreak") this.minutes = this.shortBreakMinutes;
    else if (this.mode === "longBreak") this.minutes = this.longBreakMinutes;

    if (Number.isInteger(cycleRound) && cycleRound >= 1 && cycleRound <= 4) {
      this.cycleRound = cycleRound;
    }

    if (modeChanged) {
      this.emitModeChange();
    }

    if (Number.isFinite(remaining) && remaining >= 0) {
      this.remaining = remaining;
      this.emitTick();
    }

    const currentlyRunning = Boolean(this.interval);
    if (isRunning && !currentlyRunning) {
      this.start();
    } else if (!isRunning && currentlyRunning) {
      this.pause();
    }
  }

  advanceMode() {
    if (this.mode === "focus") {
      this.completedRounds++;
      if (this.completedRounds % 4 === 0) {
        this.setMode("longBreak");
      } else {
        this.setMode("shortBreak");
      }
    } else {
      this.cycleRound = (this.completedRounds % 4) + 1;
      this.setMode("focus");
    }
    return this.mode;
  }

  toggle() {
    if (this.interval) this.pause();
    else this.start();
  }

  start() {
    if (this.interval) return;
    const endAt = Date.now() + this.remaining * 1000;
    this.interval = window.setInterval(() => {
      this.remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      this.emitTick();
      if (this.remaining === 0) {
        this.pause();
        this.emitComplete();
      }
    }, 250);
    this.dispatchEvent(new CustomEvent("running", { detail: true }));
  }

  emitComplete(sessionId) {
    const detail = { mode: this.mode, cycleRound: this.cycleRound, completedRounds: this.completedRounds, sessionId };
    this.dispatchEvent(new CustomEvent("complete", { detail }));
  }

  get running() {
    return this.sharedRunning ?? Boolean(this.interval);
  }

  displayShared(state, remaining, running, owner) {
    const modeChanged =
      this.mode !== state.mode || this.minutes !== state.minutes || this.cycleRound !== state.cycleRound;
    const runningChanged = this.running !== running;
    const tick = this.remaining !== remaining;
    Object.assign(this, state);
    this.remaining = remaining;
    this.isOwner = owner;
    this.sharedRunning = running;
    if (modeChanged) this.emitModeChange();
    if (tick || modeChanged || runningChanged) this.emitTick();
    if (runningChanged || modeChanged) this.dispatchEvent(new CustomEvent("running", { detail: running }));
  }

  pause() {
    window.clearInterval(this.interval);
    this.interval = null;
    this.dispatchEvent(new CustomEvent("running", { detail: false }));
  }

  reset() {
    this.pause();
    this.remaining = this.minutes * 60;
    this.emitTick();
  }

  getProgress() {
    const total = this.minutes * 60;
    if (total <= 0) return 0;
    return Math.max(0, Math.min(1, (total - this.remaining) / total));
  }

  emitTick() {
    this.dispatchEvent(new CustomEvent("tick", { detail: this.remaining }));
  }
}
