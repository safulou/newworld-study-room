import { expect, it, vi } from "vitest";
import { FocusTimer } from "../src/services/focus-timer.js";
import { FocusTabs, FOCUS_KEY } from "../src/services/focus-tabs.js";
import { StudyStatsManager } from "../src/services/study-stats.js";

function pair() {
  const data = new Map();
  const storage = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
  let now = Date.UTC(2026, 11, 31, 23, 59);
  let tail = Promise.resolve();
  const locks = {
    request(name, fn) {
      expect(name).toBe(FOCUS_KEY);
      tail = tail.then(fn);
      return tail;
    },
  };
  const completed = [];
  function open() {
    const timer = new FocusTimer(5);
    const stats = new StudyStatsManager(storage);
    timer.addEventListener("complete", ({ detail }) => {
      completed.push(detail.sessionId);
      if (detail.mode === "focus") stats.recordSession({ sessionId: detail.sessionId, durationMinutes: timer.minutes });
    });
    const tabs = new FocusTabs(timer, { storage, locks, now: () => now, warn: vi.fn() });
    return tabs;
  }
  return {
    a: open(),
    b: open(),
    open,
    completed,
    storage,
    data,
    advance: (ms) => {
      now += ms;
    },
    read: () => JSON.parse(storage.getItem(FOCUS_KEY)),
    history: () => new StudyStatsManager(storage).history,
  };
}

it("雙分頁假鐘 100 組競爭、暫停、續跑、休眠、關頁與舊持有者回來", async () => {
  for (let i = 0; i < 100; i++) {
    const sim = pair();
    const [first, second] = i % 2 ? [sim.a, sim.b] : [sim.b, sim.a];
    await Promise.all([first.run("toggle"), second.run("toggle")]);
    const { session, revision } = sim.read();
    expect(sim.read().owner).toBe(first.id);
    expect(second.timer.isOwner).toBe(false);
    const elapsed = 10000 + i * 131;
    sim.advance(elapsed);
    await first.run("pause");
    expect(sim.read().left).toBe(300000 - elapsed);
    sim.advance(600000);
    await second.run();
    expect(sim.completed).toHaveLength(0);
    await second.run("start");
    expect(sim.read().session).toBe(session);
    expect(sim.read().owner).toBe(second.id);
    const deadline = sim.read().deadline;
    if (i % 3 === 0) await second.hide();
    else sim.advance(5000 + i);
    await first.run();
    expect(sim.read().owner).toBe(first.id);
    expect(sim.read().deadline).toBe(deadline);
    second.active = true;
    await second.run("reset", undefined, revision);
    expect(sim.read().deadline).toBe(deadline);
    sim.advance(300000 + i);
    await Promise.all(i % 4 < 2 ? [second.run(), first.run()] : [first.run(), second.run()]);
    await Promise.all([first.run(), second.run(), sim.open().run()]);
    expect(sim.completed).toEqual([session]);
    expect(sim.history().map((item) => item.id)).toEqual([session]);
    expect(sim.read()).toMatchObject({ mode: "shortBreak", completedRounds: 1, deadline: 0 });
    expect(first.timer.mode).toBe(second.timer.mode);
  }
});

it("同一輪重讀不重複；四輪專注接長休，休息不計入統計", async () => {
  const sim = pair();
  for (let n = 1; n <= 4; n++) {
    await sim.a.run("start");
    sim.advance(300000);
    await sim.b.run();
    const saved = sim.history();
    expect(saved).toHaveLength(n);
    new StudyStatsManager(sim.storage).recordSession({ sessionId: saved[0].id });
    expect(sim.history()).toHaveLength(n);
    expect(sim.read().mode).toBe(n === 4 ? "longBreak" : "shortBreak");
    await sim.b.run("start");
    sim.advance(900000);
    await sim.a.run();
    expect(sim.read().mode).toBe("focus");
  }
  expect(sim.history()).toHaveLength(4);
  expect(new Set(sim.completed).size).toBe(8);
});

it("同一截止點只有持有者能完成，舊版自動續跑不覆蓋新決定", async () => {
  const sim = pair();
  await sim.a.run("start");
  sim.advance(299000);
  await sim.a.run();
  sim.advance(1000);
  await sim.b.run();
  expect(sim.completed).toHaveLength(0);
  await sim.a.run();
  const revision = sim.a.revision;
  await sim.b.run();
  await sim.b.run("setMode", "focus");
  await sim.a.run("start", undefined, revision);
  expect(sim.read()).toMatchObject({ mode: "focus", deadline: 0 });
  expect(sim.completed).toHaveLength(1);
});

it("整輪關頁再開，暫停不倒扣，重新設定捨棄舊輪", async () => {
  const sim = pair();
  await sim.a.run("start");
  sim.advance(1200);
  await sim.a.run("pause");
  await sim.a.hide();
  sim.advance(900000);
  const c = sim.open();
  await c.run();
  expect(c.timer.remaining).toBe(299);
  await c.run("reset");
  expect(c.timer.remaining).toBe(300);
  await c.run("start");
  await c.hide();
  sim.advance(800000);
  await sim.open().run();
  expect(sim.history()).toHaveLength(1);
});

it.each(["read", "write", "silent", "corrupt", "missing", "lock"])("儲存或鎖失效 %s 時不發獎、不重算", async (kind) => {
  const sim = pair();
  await sim.a.run("start");
  const fail = () => {
    throw new Error("unavailable");
  };
  if (kind === "write") sim.storage.setItem = fail;
  if (kind === "silent") sim.storage.setItem = () => {};
  if (kind === "read") sim.storage.getItem = fail;
  if (kind === "corrupt") sim.data.set(FOCUS_KEY, "{");
  if (kind === "missing") sim.data.delete(FOCUS_KEY);
  if (kind === "lock") sim.a.locks.request = fail;
  sim.advance(310000);
  await sim.a.run();
  expect(sim.a.warn).toHaveBeenCalledTimes(1);
  await sim.a.run("start");
  sim.advance(310000);
  await sim.a.run();
  expect(sim.a.timer.mode).toBe("shortBreak");
  expect(sim.completed).toEqual([]);
});
