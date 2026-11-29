import { describe, expect, it } from "vitest";
import {
  sanitizeMigrationBundle,
  buildTimelineItemContent,
  buildMixerTrackElement,
  buildBinauralLabelFragment,
  buildCategoryBreakdownRow,
  buildPlantsViewContent,
  buildBadgesViewContent,
  buildEmptyGiftsCard,
} from "../src/services/safe-render.js";

describe("safe-render：輸入驗證、資料清洗與純文字 DOM 建立", () => {
  it("sanitizeMigrationBundle：拒收錯誤結構，僅保留白名單欄位並清除控制字元", () => {
    expect(sanitizeMigrationBundle(null)).toBeNull();
    expect(sanitizeMigrationBundle({ app: "other" })).toBeNull();
    expect(sanitizeMigrationBundle({ app: "newworld-study-room", tasks: "not-array" })).toBeNull();
    expect(sanitizeMigrationBundle({ app: "newworld-study-room", history: "not-array" })).toBeNull();

    const cleaned = sanitizeMigrationBundle({
      app: "newworld-study-room",
      extraTop: true,
      profile: {
        roomName: "<b>自習室</b>\u0007",
        nickname: "Alice\u202E",
        minutes: 999,
        plantType: "invalid-plant",
        completionChime: "wind_chime",
        flowAutopilot: true,
        unknownProp: "drop",
      },
      tasks: [
        { id: "task_1", title: "章節\u0000筆記", completed: true, pomodoros: 2, targetPomodoros: 99, extra: 1 },
        { id: "../bad", title: "drop" },
        "corrupt",
      ],
      history: [
        {
          id: "session_1",
          date: "2026-11-29",
          timestamp: "2026-11-29T01:00:00.000Z",
          durationMinutes: 25,
          plantHarvested: "rose",
          category: "unknown",
          rating: "invalid",
          taskTitle: "<img src=x>任務",
          note: "<script>note</script>\u000b",
          extra: "drop",
        },
        { id: "", note: "drop" },
      ],
    });

    expect(cleaned).not.toBeNull();
    expect(cleaned).not.toHaveProperty("extraTop");
    expect(cleaned.profile).toEqual({
      roomName: "<b>自習室</b>",
      nickname: "Alice",
      minutes: 180,
      completionChime: "wind_chime",
      flowAutopilot: true,
    });
    expect(cleaned.tasks).toHaveLength(1);
    expect(cleaned.tasks[0]).toEqual({
      id: "task_1",
      title: "章節筆記",
      completed: true,
      pomodoros: 2,
      targetPomodoros: 20,
      createdAt: "",
    });
    expect(cleaned.history).toHaveLength(1);
    expect(cleaned.history[0]).toEqual({
      id: "session_1",
      timestamp: "2026-11-29T01:00:00.000Z",
      date: "2026-11-29",
      durationMinutes: 25,
      plantHarvested: "rose",
      taskId: null,
      taskTitle: "<img src=x>任務",
      category: "dev",
      rating: "flow",
      note: "<script>note</script>",
    });
  });

  it("buildTimelineItemContent：標籤字元以純文字呈現，不產生額外元素", () => {
    const host = document.createElement("div");
    const markupTitle = '<img src=x onerror="1">讀書';
    const markupNote = '<script>0</script>"雙引號"';
    const { fragment, noteEl } = buildTimelineItemContent(document, {
      datePrefix: "11-29 ",
      timeStr: "09:30",
      category: { label: "閱讀", icon: "📚", bg: "rgba(0,0,0,0.1)", color: "#34d399" },
      rating: { label: "深度心流", icon: "🔥" },
      taskTitle: markupTitle,
      note: markupNote,
      durationMinutes: 25,
      plantHarvested: "rose",
      plantEmoji: "🌹",
    });
    host.append(fragment);

    expect(host.querySelectorAll("img, script")).toHaveLength(0);
    expect(host.querySelector(".timeline-task-title").textContent).toBe(markupTitle);
    expect(noteEl.textContent).toBe(markupNote);
    expect(noteEl.title).toBe(markupNote);
  });

  it("buildMixerTrackElement 與 buildBinauralLabelFragment：軌道鍵與名稱僅作純文字與屬性值", () => {
    const host = document.createElement("div");
    const unusualKey = 'rain"><img src=x>';
    const trackEl = buildMixerTrackElement(document, {
      trackId: unusualKey,
      trackName: unusualKey,
      vol: 45,
      panPercent: -20,
      panText: "左 20%",
      binaural: { diff: 10, band: { icon: "🌊", band: "Alpha", desc: "專注" } },
    });
    host.append(trackEl);

    expect(host.querySelectorAll("img, script")).toHaveLength(0);
    expect(trackEl.dataset.track).toBe(unusualKey);
    expect(trackEl.querySelector(".mixer-track-name").textContent).toBe(unusualKey);
    expect(trackEl.querySelector(".mixer-track-value").textContent).toBe("45%");

    const labelHost = document.createElement("span");
    labelHost.append(buildBinauralLabelFragment(document, 12.5, { icon: "✨", band: "Alpha", desc: "<b>穩定</b>" }));
    expect(labelHost.querySelectorAll("b")).toHaveLength(0);
    expect(labelHost.textContent).toContain("12.5 Hz");
    expect(labelHost.textContent).toContain("<b>穩定</b>");
  });

  it("領域佔比／圖鑑／徽章／空贈禮元件皆以純文字組裝", () => {
    const row = buildCategoryBreakdownRow(document, {
      icon: "💻",
      label: "<img src=x>",
      minutes: 50,
      percent: 80,
      color: "#38bdf8",
    });
    expect(row.querySelectorAll("img")).toHaveLength(0);
    expect(row.textContent).toContain("<img src=x>");

    const plantsHost = document.createElement("div");
    plantsHost.append(
      buildPlantsViewContent(document, {
        floraTier: { title: "初拾片影", badge: "手作啟蒙" },
        pressedPetals: 3,
        plants: [{ id: "rose", name: "<b>玫瑰</b>", icon: "🌹", unlocked: true, harvestCount: 2 }],
      }),
    );
    expect(plantsHost.querySelectorAll("b")).toHaveLength(0);
    expect(plantsHost.querySelector(".plant-card-name").textContent).toBe("<b>玫瑰</b>");

    const badgesHost = document.createElement("div");
    badgesHost.append(
      buildBadgesViewContent(document, [
        {
          icon: "🏅",
          name: "<i>徽章</i>",
          description: "說明",
          unlocked: false,
          rarity: "rare",
          progressText: "1/3",
          progressPercent: 33,
        },
      ]),
    );
    expect(badgesHost.querySelectorAll("i")).toHaveLength(0);
    expect(badgesHost.querySelector(".badge-name").textContent).toBe("<i>徽章</i>");

    const emptyCard = buildEmptyGiftsCard(document);
    expect(emptyCard.querySelector(".empty-gifts-title").textContent).toBe("尚無書伴贈禮");
  });

  it("sanitizeMigrationBundle：非 number 的 null／空字串／布林／陣列不會轉型成 0 覆寫計時設定與時長", () => {
    const cleaned = sanitizeMigrationBundle({
      app: "newworld-study-room",
      profile: {
        nickname: "Alice",
        minutes: null,
        shortBreakMinutes: "",
        longBreakMinutes: false,
      },
      tasks: [{ id: "t1", title: "讀書", pomodoros: null, targetPomodoros: "" }],
      history: [
        { id: "h1", durationMinutes: null },
        { id: "h2", durationMinutes: "" },
        { id: "h3", durationMinutes: false },
        { id: "h4", durationMinutes: [] },
      ],
    });

    expect(cleaned).not.toBeNull();
    expect(cleaned.profile).toEqual({ nickname: "Alice" });
    expect(cleaned.profile).not.toHaveProperty("minutes");
    expect(cleaned.profile).not.toHaveProperty("shortBreakMinutes");
    expect(cleaned.profile).not.toHaveProperty("longBreakMinutes");
    expect(cleaned.tasks[0].pomodoros).toBe(0);
    expect(cleaned.tasks[0].targetPomodoros).toBe(2);
    expect(cleaned.history.map((h) => h.durationMinutes)).toEqual([25, 25, 25, 25]);
  });

  it("sanitizeMigrationBundle：tasks[].completed 僅接受真布林，字串 \"false\" 與非布林一律拒收", () => {
    const cleaned = sanitizeMigrationBundle({
      app: "newworld-study-room",
      tasks: [
        { id: "t_true", title: "已完成", completed: true },
        { id: "t_false", title: "未完成", completed: false },
        { id: "t_omit", title: "省略欄位" },
        { id: "t_str_false", title: "字串假", completed: "false" },
        { id: "t_num", title: "數字", completed: 1 },
        { id: "t_null", title: "空值", completed: null },
      ],
    });

    expect(cleaned).not.toBeNull();
    expect(cleaned.tasks.map((t) => [t.id, t.completed])).toEqual([
      ["t_true", true],
      ["t_false", false],
      ["t_omit", false],
    ]);
  });

  it("sanitizeMigrationBundle：completionChime 與 store 共用四值白名單並過濾非法值", () => {
    for (const chime of ["fanfare", "bowl", "wooden_fish", "wind_chime"]) {
      const cleaned = sanitizeMigrationBundle({
        app: "newworld-study-room",
        profile: { completionChime: chime },
      });
      expect(cleaned.profile.completionChime).toBe(chime);
    }

    for (const invalid of ["bell", "wood", "piano", "none", "invalid", null, 123]) {
      const cleaned = sanitizeMigrationBundle({
        app: "newworld-study-room",
        profile: { completionChime: invalid },
      });
      expect(cleaned.profile).not.toHaveProperty("completionChime");
    }
  });
});
