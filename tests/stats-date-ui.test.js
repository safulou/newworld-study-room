import { afterEach, expect, it, vi } from "vitest";
import html from "../index.html?raw";
import { FocusPosterGenerator } from "../src/services/poster-generator.js";
import { StudyStatsManager } from "../src/services/study-stats.js";

vi.mock("lucide", { spy: true });
vi.mock("../src/services/p2p-room.js", () => ({
  P2PRoom: class extends EventTarget {
    async start() {}
    restoreOutbox() {}
    destroy() {}
  },
}));

vi.mock("../src/services/doll-viewer.js", () => {
  throw new Error("WebGL is unavailable in jsdom");
});

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
  document.body.replaceChildren();
});

it("shows the local day's minutes on the home page and focus share card", async () => {
  vi.mocked((await import("lucide")).createIcons).mockImplementation(() => {});
  vi.useFakeTimers();
  const instant = new Date("2026-11-27T16:30:00.000Z");
  vi.setSystemTime(instant);
  const localDate = new Intl.DateTimeFormat("sv-SE").format(instant);
  new StudyStatsManager(localStorage).recordSession({ durationMinutes: 25 });

  const page = new DOMParser().parseFromString(html, "text/html");
  document.body.replaceChildren(...page.body.childNodes);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  const modal = document.querySelector("#posterModal");
  modal.showModal = () => {
    modal.open = true;
  };
  const generate = vi.spyOn(FocusPosterGenerator, "generate").mockReturnValue(document.createElement("canvas"));

  await import("../src/main.js");
  await vi.dynamicImportSettled();

  document.querySelector("#btnOpenPoster").click();
  expect.soft(document.querySelector("#statTodayMinutes").textContent).toBe("25");
  expect.soft(document.querySelector("#dailyGoalCurrentText").textContent).toBe("25");
  expect(generate).toHaveBeenCalledWith(expect.objectContaining({ date: localDate, todayMinutes: 25 }));
}, 15000); // 冷載入整個 main.js，高負載下可能超過預設 5 秒（NW2）
