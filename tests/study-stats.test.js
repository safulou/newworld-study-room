import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  StudyStatsManager,
  FOCUS_CATEGORIES,
  GARDEN_DIURNAL_PHASES,
  getGardenDiurnalPhase,
  formatLocalDateKey,
} from "../src/services/study-stats.js";

class MockStorage {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return this.store[key] || null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
}

describe("StudyStatsManager Service", () => {
  let stats;
  let mockStorage;

  beforeEach(() => {
    mockStorage = new MockStorage();
    stats = new StudyStatsManager(mockStorage);
  });

  it("records study sessions accurately", () => {
    const entry = stats.recordSession({
      durationMinutes: 30,
      plantHarvested: "tulip",
      taskId: "task_123",
    });

    expect(entry.durationMinutes).toBe(30);
    expect(entry.plantHarvested).toBe("tulip");
    expect(stats.getTotalMinutes()).toBe(30);
  });

  it("calculates harvest counts correctly", () => {
    stats.recordSession({ durationMinutes: 25, plantHarvested: "rose" });
    stats.recordSession({ durationMinutes: 25, plantHarvested: "rose" });
    stats.recordSession({ durationMinutes: 25, plantHarvested: "cactus" });

    const counts = stats.getHarvestCounts();
    expect(counts["rose"]).toBe(2);
    expect(counts["cactus"]).toBe(1);
  });

  it("computes streak days for active sessions", () => {
    expect(stats.getCurrentStreakDays()).toBe(0);

    // Record session for today
    stats.recordSession({ durationMinutes: 25 });
    expect(stats.getCurrentStreakDays()).toBe(1);
  });

  it("provides executive summary", () => {
    stats.recordSession({ durationMinutes: 60, plantHarvested: "pine" });
    const summary = stats.getExecutiveSummary();

    expect(summary.totalSessions).toBe(1);
    expect(summary.totalMinutes).toBe(60);
    expect(summary.totalHours).toBe(1.0);
    expect(summary.harvestCounts["pine"]).toBe(1);
  });

  it("generates 28-day heatmap data accurately", () => {
    stats.recordSession({ durationMinutes: 45 });
    const heatmap = stats.getHeatmapData(28);
    expect(heatmap.length).toBe(28);
    const todayData = heatmap[heatmap.length - 1];
    expect(todayData.minutes).toBe(45);
    expect(todayData.level).toBe(2);
  });

  it("supports heatmap offset pagination and date range summary", () => {
    stats.recordSession({ durationMinutes: 30 });
    const currentRange = stats.getHeatmapRange(28, 0);
    expect(currentRange.totalMinutes).toBe(30);
    expect(currentRange.activeDays).toBe(1);
    expect(currentRange.startDate).toBeDefined();
    expect(currentRange.endDate).toBeDefined();

    const previousPage = stats.getHeatmapData(28, 28);
    expect(previousPage.length).toBe(28);
  });

  it("exports formatted markdown study log", () => {
    stats.recordSession({ durationMinutes: 25, plantHarvested: "rose" });
    const md = stats.exportMarkdownSummary([{ title: "撰寫代碼", completed: true, pomodoros: 1 }]);
    expect(md).toContain("NewWorld Study Room 伴讀工作日誌");
    expect(md).toContain("玫瑰 x1");
    expect(md).toContain("[x] 撰寫代碼 (🍅 1)");
  });

  it("returns botanical herbarium and badge unlocking progress", () => {
    stats.recordSession({ durationMinutes: 25, plantHarvested: "rose" });
    const herbarium = stats.getHerbarium();
    expect(herbarium.length).toBe(5);

    const rose = herbarium.find((p) => p.id === "rose");
    expect(rose.unlocked).toBe(true);
    expect(rose.harvestCount).toBe(1);

    const tulip = herbarium.find((p) => p.id === "tulip");
    expect(tulip.unlocked).toBe(false);

    const badges = stats.getBadges();
    expect(badges.length).toBe(13);
    const firstSprout = badges.find((b) => b.id === "first_sprout");
    expect(firstSprout.unlocked).toBe(true);
    expect(firstSprout.progressPercent).toBe(100);
    const botanist = badges.find((b) => b.id === "botanist");
    expect(botanist.unlocked).toBe(false);
    expect(botanist.progressPercent).toBe(20);
    const goldenBotanist = badges.find((b) => b.id === "golden_botanist");
    expect(goldenBotanist.unlocked).toBe(false);
    expect(goldenBotanist.rarity).toBe("legendary");

    const badgesWithGoal = stats.getBadges({ dailyGoalAchieved: true });
    const goalBadge = badgesWithGoal.find((b) => b.id === "goal_achiever");
    expect(goalBadge.unlocked).toBe(true);
    expect(goalBadge.progressPercent).toBe(100);

    const badgesWithoutGoal = stats.getBadges({ dailyGoalAchieved: false });
    const unachievedGoalBadge = badgesWithoutGoal.find((b) => b.id === "goal_achiever");
    expect(unachievedGoalBadge.unlocked).toBe(false);
  });

  it("calculates 24-hour focus distribution and peak flow window", () => {
    stats.recordSession({ durationMinutes: 50 });
    const dist = stats.getHourlyDistribution();
    expect(dist.hours.length).toBe(24);
    expect(dist.totalMinutes).toBe(50);
    expect(dist.peakHour).not.toBeNull();
    expect(dist.peakMinutes).toBe(50);
  });

  it("calculates focus category breakdown analytics and percentage share", () => {
    expect(FOCUS_CATEGORIES.dev).toBeDefined();
    expect(FOCUS_CATEGORIES.read).toBeDefined();

    stats.recordSession({ durationMinutes: 50, category: "dev" });
    stats.recordSession({ durationMinutes: 25, category: "read" });
    stats.recordSession({ durationMinutes: 25, category: "dev" });

    const breakdown = stats.getCategoryBreakdown();
    expect(breakdown.totalMinutes).toBe(100);
    expect(breakdown.topCategory.id).toBe("dev");

    const devCat = breakdown.categories.find((c) => c.id === "dev");
    expect(devCat.minutes).toBe(75);
    expect(devCat.percent).toBe(75);

    const readCat = breakdown.categories.find((c) => c.id === "read");
    expect(readCat.minutes).toBe(25);
    expect(readCat.percent).toBe(25);

    const md = stats.exportMarkdownSummary();
    expect(md).toContain("專注類別分佈");
    expect(md).toContain("開發: 75分 (75%)");
  });

  it("retrieves and deletes today's focus session timeline items", () => {
    const s1 = stats.recordSession({ durationMinutes: 25, category: "dev", plantHarvested: "rose" });
    const s2 = stats.recordSession({ durationMinutes: 50, category: "write", plantHarvested: "tulip" });

    const todaySessions = stats.getTodaySessions();
    expect(todaySessions.length).toBe(2);
    expect(todaySessions[0].id).toBe(s2.id); // Newest first

    const deleted = stats.deleteSession(s1.id);
    expect(deleted.id).toBe(s1.id);
    expect(stats.getTodaySessions().length).toBe(1);
    expect(stats.getTotalMinutes()).toBe(50);

    expect(stats.deleteSession("non_existent_id")).toBeNull();
  });

  it("records and updates post-session flow rating and note reflection", () => {
    const s = stats.recordSession({
      durationMinutes: 25,
      category: "dev",
      rating: "steady",
      note: "完成演算法重構",
    });

    expect(s.rating).toBe("steady");
    expect(s.note).toBe("完成演算法重構");

    const updated = stats.updateSession(s.id, {
      rating: "flow",
      note: "突破核心難題！",
      taskTitle: "設計系統重構模組",
      category: "review",
    });
    expect(updated).not.toBeNull();
    expect(updated.rating).toBe("flow");
    expect(updated.note).toBe("突破核心難題！");
    expect(updated.taskTitle).toBe("設計系統重構模組");
    expect(updated.category).toBe("review");

    // Invalid rating falls back to flow
    stats.updateSession(s.id, { rating: "invalid_rating" });
    expect(stats.history.find((h) => h.id === s.id).rating).toBe("flow");

    expect(stats.updateSession("non_existent", { rating: "steady" })).toBeNull();
  });

  it("calculates weekly trend analytics and compares against previous week", () => {
    const now = new Date("2026-10-05T12:00:00Z");
    stats.history = [
      {
        id: "s1",
        timestamp: "2026-10-05T10:00:00Z",
        date: "2026-10-05",
        durationMinutes: 50,
        category: "dev",
        rating: "flow",
        plantHarvested: "rose",
      },
      {
        id: "s2",
        timestamp: "2026-10-04T10:00:00Z",
        date: "2026-10-04",
        durationMinutes: 25,
        category: "read",
        rating: "steady",
        plantHarvested: "tulip",
      },
      {
        id: "s3",
        timestamp: "2026-09-26T10:00:00Z",
        date: "2026-09-26",
        durationMinutes: 50,
        category: "dev",
        rating: "warmup",
        plantHarvested: "cactus",
      },
    ];

    const trend = stats.getWeeklyTrend(now);
    expect(trend.currentMinutes).toBe(75);
    expect(trend.previousMinutes).toBe(50);
    expect(trend.diffPercent).toBe(50);
    expect(trend.totalSessions).toBe(2);
    expect(trend.flowRate).toBe(50);
    expect(trend.mostProductiveDay).toBe("週一");
    expect(trend.peakDayMinutes).toBe(50);
  });

  it("exports comprehensive executive markdown weekly review report", () => {
    stats.history = [
      {
        id: "s1",
        timestamp: new Date().toISOString(),
        date: formatLocalDateKey(new Date()),
        durationMinutes: 50,
        category: "dev",
        rating: "flow",
        plantHarvested: "rose",
        note: "重構核心服務架構",
      },
    ];

    const tasks = [{ id: "t1", title: "優化雙耳節律", completed: true, pomodoros: 2 }];
    const report = stats.exportExecutiveMarkdownReport("Arsen", tasks);

    expect(report).toContain("心流復盤週報");
    expect(report).toContain("旅人暱稱：Arsen");
    expect(report).toContain("核心心流與專注成效");
    expect(report).toContain("領域時間分配");
    expect(report).toContain("植栽花語收穫庫");
    expect(report).toContain("近期任務清單完成狀態");
    expect(report).toContain("優化雙耳節律 (🍅 2)");
    expect(report).toContain("今日專注時序與心流筆記");
    expect(report).toContain("🔥 深度心流");
    expect(report).toContain("重構核心服務架構");
  });

  it("filters sessions by date range, category, and rating and generates scoped reports", () => {
    const now = new Date("2026-10-06T12:00:00Z").getTime();
    stats.history = [
      {
        id: "s1",
        timestamp: "2026-10-06T09:00:00Z",
        date: "2026-10-06",
        durationMinutes: 25,
        category: "dev",
        rating: "flow",
      },
      {
        id: "s2",
        timestamp: "2026-10-05T14:00:00Z",
        date: "2026-10-05",
        durationMinutes: 50,
        category: "read",
        rating: "steady",
      },
      {
        id: "s3",
        timestamp: "2026-09-20T10:00:00Z",
        date: "2026-09-20",
        durationMinutes: 30,
        category: "dev",
        rating: "warmup",
      },
    ];

    // Filter today
    const todayResult = stats.getFilteredSessions({ range: "today", now });
    expect(todayResult.totalCount).toBe(1);
    expect(todayResult.totalMinutes).toBe(25);
    expect(todayResult.flowCount).toBe(1);

    // Filter week
    const weekResult = stats.getFilteredSessions({ range: "week", now });
    expect(weekResult.totalCount).toBe(2);
    expect(weekResult.totalMinutes).toBe(75);

    // Filter by category
    const devResult = stats.getFilteredSessions({ range: "all", category: "dev", now });
    expect(devResult.totalCount).toBe(2);
    expect(devResult.totalMinutes).toBe(55);

    // Filter by rating
    const flowResult = stats.getFilteredSessions({ range: "all", rating: "flow", now });
    expect(flowResult.totalCount).toBe(1);

    // Scoped Markdown Report
    const weekReport = stats.exportExecutiveMarkdownReport("Lina", [], { range: "week", now });
    expect(weekReport).toContain("心流復盤報告（近 7 天）");
  });

  it("filters sessions with keyword search and plant harvested tags", () => {
    stats.history = [
      {
        id: "s1",
        timestamp: "2026-10-05T10:00:00Z",
        date: "2026-10-05",
        durationMinutes: 45,
        category: "dev",
        rating: "flow",
        taskTitle: "重構音景音頻節點",
        note: "完成 Web Audio 衰減平滑曲線",
        plantHarvested: "rose",
      },
      {
        id: "s2",
        timestamp: "2026-10-04T10:00:00Z",
        date: "2026-10-04",
        durationMinutes: 30,
        category: "read",
        rating: "steady",
        taskTitle: "閱讀 Three.js 著色器專著",
        note: "自訂頂點著色器筆記",
        plantHarvested: "tulip",
      },
      {
        id: "s3",
        timestamp: "2026-10-03T10:00:00Z",
        date: "2026-10-03",
        durationMinutes: 25,
        category: "design",
        rating: "warmup",
        taskTitle: "繪製自習室草木書籤",
        note: "手作壓花金屬銘牌樣式",
        plantHarvested: "pine",
      },
    ];

    // Search by taskTitle keyword
    const titleMatch = stats.getFilteredSessions({ range: "all", query: "重構" });
    expect(titleMatch.totalCount).toBe(1);
    expect(titleMatch.sessions[0].id).toBe("s1");

    // Search by note keyword
    const noteMatch = stats.getFilteredSessions({ range: "all", query: "著色器" });
    expect(noteMatch.totalCount).toBe(1);
    expect(noteMatch.sessions[0].id).toBe("s2");

    // Search by plant name (Chinese)
    const plantMatch = stats.getFilteredSessions({ range: "all", query: "玫瑰" });
    expect(plantMatch.totalCount).toBe(1);
    expect(plantMatch.sessions[0].id).toBe("s1");

    // Search by category label (Chinese)
    const catMatch = stats.getFilteredSessions({ range: "all", query: "設計" });
    expect(catMatch.totalCount).toBe(1);
    expect(catMatch.sessions[0].id).toBe("s3");

    // Filter by plant key
    const plantFilter = stats.getFilteredSessions({ range: "all", plant: "tulip" });
    expect(plantFilter.totalCount).toBe(1);
    expect(plantFilter.sessions[0].id).toBe("s2");

    // Non-matching query returns empty
    const noMatch = stats.getFilteredSessions({ range: "all", query: "宇宙太空" });
    expect(noMatch.totalCount).toBe(0);
    expect(noMatch.sessions).toEqual([]);
  });

  it("calculates flow momentum gauge and adaptive smart break recommendations", () => {
    // 1. Dormant momentum (no sessions)
    const emptyMomentum = stats.getFlowMomentum([]);
    expect(emptyMomentum.score).toBe(0);
    expect(emptyMomentum.tier).toBe("dormant");
    expect(emptyMomentum.levelName).toBe("蓄勢待發");

    // 2. High momentum
    const activeSessions = [
      { durationMinutes: 50, rating: "flow" },
      { durationMinutes: 50, rating: "flow" },
      { durationMinutes: 25, rating: "flow" },
    ];
    const highMomentum = stats.getFlowMomentum(activeSessions);
    expect(highMomentum.totalMinutes).toBe(125);
    expect(highMomentum.sessionCount).toBe(3);
    expect(highMomentum.flowRate).toBe(100);
    expect(highMomentum.score).toBeGreaterThanOrEqual(80);
    expect(highMomentum.tier).toBe("hyper_focus");
    expect(highMomentum.levelName).toBe("深度超頻");

    // 3. Smart break recommendation for deep session
    const recDeep = stats.getSmartBreakRecommendation({ durationMinutes: 50, rating: "flow" }, activeSessions);
    expect(recDeep.recommendedMinutes).toBe(10);
    expect(recDeep.reason).toContain("深度心流後");

    // 4. Smart break recommendation for short sprint
    const recSprint = stats.getSmartBreakRecommendation({ durationMinutes: 15, rating: "warmup" }, activeSessions);
    expect(recSprint.recommendedMinutes).toBe(3);
    expect(recSprint.reason).toContain("短衝刺熱身");

    // 5. Smart break recommendation for marathon session (> 180 min total)
    const longDaySessions = [
      { durationMinutes: 60, rating: "flow" },
      { durationMinutes: 60, rating: "flow" },
      { durationMinutes: 65, rating: "steady" },
    ];
    const recMarathon = stats.getSmartBreakRecommendation({ durationMinutes: 65, rating: "steady" }, longDaySessions);
    expect(recMarathon.recommendedMinutes).toBe(15);
    expect(recMarathon.reason).toContain("超過 3 小時");
  });

  it("calculates daily goal progress correctly with clamping and completion status", () => {
    // Empty state
    const progress0 = stats.getDailyGoalProgress(100);
    expect(progress0.goalMinutes).toBe(100);
    expect(progress0.todayMinutes).toBe(0);
    expect(progress0.percent).toBe(0);
    expect(progress0.completed).toBe(false);
    expect(progress0.remainingMinutes).toBe(100);
    expect(progress0.pomoCount).toBe(0);

    // Record 50m session
    stats.recordSession({ durationMinutes: 50, rating: "flow" });
    const progress50 = stats.getDailyGoalProgress(100);
    expect(progress50.todayMinutes).toBe(50);
    expect(progress50.percent).toBe(50);
    expect(progress50.completed).toBe(false);
    expect(progress50.remainingMinutes).toBe(50);
    expect(progress50.pomoCount).toBe(1);

    // Record another 50m session -> completed
    stats.recordSession({ durationMinutes: 50, rating: "steady" });
    const progress100 = stats.getDailyGoalProgress(100);
    expect(progress100.todayMinutes).toBe(100);
    expect(progress100.percent).toBe(100);
    expect(progress100.completed).toBe(true);
    expect(progress100.remainingMinutes).toBe(0);
    expect(progress100.pomoCount).toBe(2);

    // Exceed goal -> capped at 100%
    stats.recordSession({ durationMinutes: 30, rating: "flow" });
    const progressOver = stats.getDailyGoalProgress(100);
    expect(progressOver.todayMinutes).toBe(130);
    expect(progressOver.percent).toBe(100);
    expect(progressOver.completed).toBe(true);
    expect(progressOver.remainingMinutes).toBe(0);

    // Sanitization & bounds (min 10, max 720)
    expect(stats.getDailyGoalProgress(5).goalMinutes).toBe(10);
    expect(stats.getDailyGoalProgress(1000).goalMinutes).toBe(720);
    expect(stats.getDailyGoalProgress("invalid").goalMinutes).toBe(100);
  });

  it("calculates botanical garden diurnal circadian phases accurately across 24 hours", () => {
    // Dawn: 05:00 - 06:59
    const dawn1 = new Date(2026, 9, 14, 5, 0);
    const dawn2 = new Date(2026, 9, 14, 6, 59);
    expect(getGardenDiurnalPhase(dawn1)).toBe("dawn");
    expect(getGardenDiurnalPhase(dawn2)).toBe("dawn");

    // Morning: 07:00 - 10:59
    const morning1 = new Date(2026, 9, 14, 7, 0);
    const morning2 = new Date(2026, 9, 14, 10, 30);
    expect(getGardenDiurnalPhase(morning1)).toBe("morning");
    expect(getGardenDiurnalPhase(morning2)).toBe("morning");

    // Noon: 11:00 - 14:59
    const noon1 = new Date(2026, 9, 14, 11, 0);
    const noon2 = new Date(2026, 9, 14, 14, 45);
    expect(getGardenDiurnalPhase(noon1)).toBe("noon");
    expect(getGardenDiurnalPhase(noon2)).toBe("noon");

    // Dusk: 15:00 - 18:29
    const dusk1 = new Date(2026, 9, 14, 15, 0);
    const dusk2 = new Date(2026, 9, 14, 18, 29);
    expect(getGardenDiurnalPhase(dusk1)).toBe("dusk");
    expect(getGardenDiurnalPhase(dusk2)).toBe("dusk");

    // Night: 18:30 - 04:59
    const night1 = new Date(2026, 9, 14, 18, 30);
    const night2 = new Date(2026, 9, 14, 23, 59);
    const night3 = new Date(2026, 9, 14, 0, 0);
    const night4 = new Date(2026, 9, 14, 4, 59);
    expect(getGardenDiurnalPhase(night1)).toBe("night");
    expect(getGardenDiurnalPhase(night2)).toBe("night");
    expect(getGardenDiurnalPhase(night3)).toBe("night");
    expect(getGardenDiurnalPhase(night4)).toBe("night");

    // Verify metadata dictionary
    expect(GARDEN_DIURNAL_PHASES.dawn.name).toBe("黎明朝霞");
    expect(GARDEN_DIURNAL_PHASES.morning.name).toBe("晨曦朝露");
    expect(GARDEN_DIURNAL_PHASES.noon.name).toBe("正午天青");
    expect(GARDEN_DIURNAL_PHASES.dusk.name).toBe("薄暮夕照");
    expect(GARDEN_DIURNAL_PHASES.night.name).toBe("靜謐夜幕");
  });

  describe("local calendar date keys, DST transitions, and UUID session IDs", () => {
    afterEach(() => {
      vi.useRealTimers();
    });

    it("uses local calendar date consistently for early-morning sessions and generates unique UUID IDs", () => {
      vi.useFakeTimers();
      // 2026-11-27T16:30:00.000Z is 2026-11-28 00:30:00 in UTC+8
      const fixedInstant = new Date("2026-11-27T16:30:00.000Z");
      vi.setSystemTime(fixedInstant);

      const expectedLocalDate = [
        fixedInstant.getFullYear(),
        String(fixedInstant.getMonth() + 1).padStart(2, "0"),
        String(fixedInstant.getDate()).padStart(2, "0"),
      ].join("-");

      const s1 = stats.recordSession({ durationMinutes: 25, plantHarvested: "rose" });
      const s2 = stats.recordSession({ durationMinutes: 30, plantHarvested: "tulip" });

      expect(s1.date).toBe(expectedLocalDate);
      expect(s2.date).toBe(expectedLocalDate);
      expect(s1.id).toMatch(/^session_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
      expect(s2.id).toMatch(/^session_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
      expect(s1.id).not.toBe(s2.id);

      const heatmap = stats.getHeatmapData(7);
      expect(heatmap[heatmap.length - 1].date).toBe(expectedLocalDate);
      expect(heatmap[heatmap.length - 1].minutes).toBe(55);
      expect(stats.getTodaySessions()).toHaveLength(2);
      expect(stats.getDailyGoalProgress(100, fixedInstant.getTime()).todayMinutes).toBe(55);
      expect(stats.getCurrentStreakDays()).toBe(1);

      // Deleting s2 at the exact same millisecond must remove only s2 (30m)
      const removed = stats.deleteSession(s2.id);
      expect(removed.id).toBe(s2.id);
      expect(removed.durationMinutes).toBe(30);
      expect(stats.history).toHaveLength(1);
      expect(stats.history[0].id).toBe(s1.id);
      expect(stats.history[0].durationMinutes).toBe(25);
    });

    it("migrates stored UTC date keys once and includes legacy minutes on the local day", () => {
      vi.useFakeTimers();
      const timestamp = "2026-11-27T16:30:00.000Z";
      vi.setSystemTime(new Date(timestamp));
      const date = new Date(timestamp);
      const formatter = new Intl.DateTimeFormat("sv-SE");
      const localDate = formatter.format(date);
      date.setDate(date.getDate() - 1);
      const previousDate = formatter.format(date);
      const legacyEntry = { id: "session_legacy", timestamp, date: "2026-11-27", durationMinutes: 25 };
      const write = vi.spyOn(mockStorage, "setItem");
      mockStorage.setItem("newworld_study_stats_v1", JSON.stringify([legacyEntry]));
      write.mockClear();

      const migrated = new StudyStatsManager(mockStorage);
      expect.soft(migrated.getTodaySessions()).toEqual([{ ...legacyEntry, date: localDate }]);
      expect.soft(migrated.getDailyGoalProgress().todayMinutes).toBe(25);
      expect
        .soft(
          migrated
            .getHeatmapData(7)
            .slice(-2)
            .map(({ date, minutes }) => [date, minutes]),
        )
        .toEqual([
          [previousDate, 0],
          [localDate, 25],
        ]);
      expect(write).toHaveBeenCalledTimes(1);
      expect(new StudyStatsManager(mockStorage).history).toEqual(migrated.history);
      expect(write).toHaveBeenCalledTimes(1);
    });

    it("keeps date-only records and normalizes timestamped records across the local year boundary", () => {
      const timestamp = new Date(2027, 0, 1, 0, 30).toISOString();
      mockStorage.setItem(
        "newworld_study_stats_v1",
        JSON.stringify([
          null,
          { id: "date-only", date: "2026-12-31", durationMinutes: 15 },
          { id: "invalid-timestamp", timestamp: "unknown", date: "2026-12-31", durationMinutes: 5 },
          { id: "new-year", timestamp, date: timestamp.slice(0, 10), durationMinutes: 10 },
        ]),
      );

      expect(new StudyStatsManager(mockStorage).history).toMatchObject([
        { id: "date-only", date: "2026-12-31" },
        { id: "invalid-timestamp", date: "2026-12-31" },
        { id: "new-year", date: "2027-01-01" },
      ]);
    });

    it("computes consecutive streak days and heatmap windows accurately across spring and fall DST dates", () => {
      vi.useFakeTimers();

      // Spring-forward window (2026-03-08 is a 23h DST day in America/New_York)
      vi.setSystemTime(new Date(2026, 2, 9, 0, 30, 0));
      stats.history = [
        { id: "d1", timestamp: new Date(2026, 2, 7, 10, 0).toISOString(), date: "2026-03-07", durationMinutes: 25 },
        { id: "d2", timestamp: new Date(2026, 2, 8, 10, 0).toISOString(), date: "2026-03-08", durationMinutes: 25 },
        { id: "d3", timestamp: new Date(2026, 2, 9, 0, 15).toISOString(), date: "2026-03-09", durationMinutes: 25 },
      ];
      expect(stats.getCurrentStreakDays()).toBe(3);
      const springHeatmap = stats.getHeatmapData(7);
      expect(springHeatmap.map((d) => d.date)).toEqual([
        "2026-03-03",
        "2026-03-04",
        "2026-03-05",
        "2026-03-06",
        "2026-03-07",
        "2026-03-08",
        "2026-03-09",
      ]);

      // Fall-back window (2026-11-01 is a 25h DST day in America/New_York)
      vi.setSystemTime(new Date(2026, 10, 2, 0, 30, 0));
      stats.history = [
        { id: "f1", timestamp: new Date(2026, 9, 31, 10, 0).toISOString(), date: "2026-10-31", durationMinutes: 25 },
        { id: "f2", timestamp: new Date(2026, 10, 1, 10, 0).toISOString(), date: "2026-11-01", durationMinutes: 25 },
        { id: "f3", timestamp: new Date(2026, 10, 2, 0, 15).toISOString(), date: "2026-11-02", durationMinutes: 25 },
      ];
      expect(stats.getCurrentStreakDays()).toBe(3);
      const fallHeatmap = stats.getHeatmapData(7);
      expect(fallHeatmap.map((d) => d.date)).toEqual([
        "2026-10-27",
        "2026-10-28",
        "2026-10-29",
        "2026-10-30",
        "2026-10-31",
        "2026-11-01",
        "2026-11-02",
      ]);
    });
  });
});

it("近七天單次中位數排除未來、無效和過期紀錄", () => {
  const now = Date.UTC(2026, 1, 10);
  const data = { history: [] };
  const median = () => StudyStatsManager.prototype.getSessionMedian.call(data, now);
  expect(median()).toBeNull();
  data.history = [0, 5, 10, 15, 100].map((durationMinutes) => ({ timestamp: now, durationMinutes }));
  data.history.push({ timestamp: now + 1, durationMinutes: 500 });
  data.history.push({ timestamp: now - 8 * 86400000, durationMinutes: 500 });
  expect(median()).toBe(12.5);
});
