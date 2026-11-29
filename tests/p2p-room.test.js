import { describe, expect, it, vi } from "vitest";
import { P2PRoom, p2pInternals } from "../src/services/p2p-room.js";

describe("P2P protocol validation", () => {
  it("requires bounded Tip fields", () => {
    expect(p2pInternals.isTip({ id: "1", by: "A", text: "加油", createdAt: 1 })).toBe(true);
    expect(p2pInternals.isTip({ id: "1", by: "A".repeat(19), text: "加油", createdAt: 1 })).toBe(false);
    expect(p2pInternals.isTip({ id: "1", by: "A", text: "x".repeat(73), createdAt: 1 })).toBe(false);
  });

  it("accepts only safe room identifiers and tokens", () => {
    const token = "a".repeat(32);
    expect(p2pInternals.safeHostId("room_123-abc")).toBe("room_123-abc");
    expect(p2pInternals.safeHostId("../room")).toBe("");
    expect(p2pInternals.safeRoomToken(token)).toBe(token);
    expect(p2pInternals.safeRoomToken("short")).toBe("");
  });

  it("defines standard list of peer reaction emojis", () => {
    expect(p2pInternals.REACTION_EMOJIS).toContain("💡");
    expect(p2pInternals.REACTION_EMOJIS).toContain("🔥");
    expect(p2pInternals.REACTION_EMOJIS).toContain("☕");
    expect(p2pInternals.REACTION_EMOJIS.length).toBeGreaterThanOrEqual(5);
  });

  it("validates timer-sync broadcast payload", () => {
    expect(
      p2pInternals.isTimerSync({
        type: "timer-sync",
        mode: "focus",
        remaining: 1200,
        isRunning: true,
        cycleRound: 2,
      }),
    ).toBe(true);

    // Invalid mode
    expect(
      p2pInternals.isTimerSync({
        type: "timer-sync",
        mode: "party",
        remaining: 1200,
        isRunning: true,
        cycleRound: 2,
      }),
    ).toBe(false);

    // Invalid cycleRound
    expect(
      p2pInternals.isTimerSync({
        type: "timer-sync",
        mode: "shortBreak",
        remaining: 300,
        isRunning: false,
        cycleRound: 5,
      }),
    ).toBe(false);
  });

  it("validates peer-interaction payload and actions", () => {
    expect(p2pInternals.INTERACTION_ACTIONS).toEqual(["clink", "knock"]);
    expect(
      p2pInternals.isInteraction({
        type: "peer-interaction",
        action: "clink",
        by: "小森",
      }),
    ).toBe(true);
    expect(
      p2pInternals.isInteraction({
        type: "peer-interaction",
        action: "knock",
        by: "旅人",
      }),
    ).toBe(true);
    expect(
      p2pInternals.isInteraction({
        type: "peer-interaction",
        action: "hug",
        by: "小森",
      }),
    ).toBe(false);
    expect(
      p2pInternals.isInteraction({
        type: "peer-interaction",
        action: "clink",
        by: "A".repeat(20),
      }),
    ).toBe(false);
  });

  it("validates peer-status payload with bounded length", () => {
    expect(p2pInternals.isPeerStatus).toBeDefined();
    expect(
      p2pInternals.isPeerStatus({
        type: "peer-status",
        by: "Arsen",
        status: "focusing",
        intention: "優化系統架構",
        weather: "snow",
        sprintPreset: "deep",
      }),
    ).toBe(true);

    expect(
      p2pInternals.isPeerStatus({
        type: "peer-status",
        by: "",
        status: "focusing",
      }),
    ).toBe(false);

    expect(
      p2pInternals.isPeerStatus({
        type: "peer-status",
        by: "A".repeat(20),
        status: "focusing",
      }),
    ).toBe(false);
  });

  it("validates soundscape-sync payload", () => {
    expect(p2pInternals.isSoundscapeSync).toBeDefined();
    expect(
      p2pInternals.isSoundscapeSync({
        type: "soundscape-sync",
        by: "HostArsen",
        tracks: { rain: 0.6, campfire: 0.3 },
        pans: { rain: -0.2 },
        coordinates: { rain: { x: -0.2, y: 0.7 } },
        distanceDamping: true,
        eq: { bass: 2, mid: 0, treble: -1 },
        reverb: { preset: "cabin", wet: 0.2 },
      }),
    ).toBe(true);

    // Boolean distanceDamping is accepted (false)
    expect(
      p2pInternals.isSoundscapeSync({
        type: "soundscape-sync",
        by: "HostArsen",
        tracks: { rain: 0.5 },
        distanceDamping: false,
      }),
    ).toBe(true);

    // Non-boolean distanceDamping fails validation
    expect(
      p2pInternals.isSoundscapeSync({
        type: "soundscape-sync",
        by: "HostArsen",
        tracks: { rain: 0.5 },
        distanceDamping: "invalid_string",
      }),
    ).toBe(false);

    // Invalid type
    expect(
      p2pInternals.isSoundscapeSync({
        type: "invalid",
        by: "Host",
        tracks: {},
      }),
    ).toBe(false);

    // Missing tracks object
    expect(
      p2pInternals.isSoundscapeSync({
        type: "soundscape-sync",
        by: "Host",
        tracks: null,
      }),
    ).toBe(false);

    // Nickname too long
    expect(
      p2pInternals.isSoundscapeSync({
        type: "soundscape-sync",
        by: "A".repeat(20),
        tracks: {},
      }),
    ).toBe(false);
  });

  it("validates bookmark-gift payload", () => {
    expect(p2pInternals.isBookmarkGift).toBeDefined();
    expect(
      p2pInternals.isBookmarkGift({
        type: "bookmark-gift",
        bookmark: {
          plantKey: "rose",
          harvestCount: 5,
          senderNickname: "Arsen",
          personalInscription: "寧靜致遠",
          theme: "forest",
        },
      }),
    ).toBe(true);

    // Missing bookmark
    expect(
      p2pInternals.isBookmarkGift({
        type: "bookmark-gift",
      }),
    ).toBe(false);

    // Invalid type
    expect(
      p2pInternals.isBookmarkGift({
        type: "other",
        bookmark: { plantKey: "rose", senderNickname: "Arsen" },
      }),
    ).toBe(false);
  });

  it("validates bookmark-gratitude payload", () => {
    expect(p2pInternals.isBookmarkGratitude).toBeDefined();
    expect(
      p2pInternals.isBookmarkGratitude({
        type: "bookmark-gratitude",
        gratitude: {
          giftId: "g-1",
          plantKey: "pine",
          senderNickname: "Alice",
          replyMessage: "謝謝你的松樹書籤！",
        },
      }),
    ).toBe(true);

    // Missing gratitude
    expect(
      p2pInternals.isBookmarkGratitude({
        type: "bookmark-gratitude",
      }),
    ).toBe(false);

    // Invalid type
    expect(
      p2pInternals.isBookmarkGratitude({
        type: "other",
        gratitude: { senderNickname: "Alice" },
      }),
    ).toBe(false);
  });

  it("tracks peerStatuses and computes focusing peer counts accurately", () => {
    const room = new P2PRoom({ getSnapshot: () => ({ tips: [] }) });
    expect(room.getFocusingPeerCount()).toBe(0);
    expect(room.getFocusingPeers()).toEqual([]);

    // Simulate incoming peer statuses
    room.peerStatuses.set("peer-1", { peerId: "peer-1", by: "Alice", status: "focusing" });
    room.peerStatuses.set("peer-2", { peerId: "peer-2", by: "Bob", status: "resting" });

    expect(room.getFocusingPeerCount()).toBe(1);
    expect(room.getFocusingPeers()).toEqual([{ peerId: "peer-1", by: "Alice", status: "focusing" }]);

    room.peerStatuses.set("peer-2", { peerId: "peer-2", by: "Bob", status: "focusing" });
    expect(room.getFocusingPeerCount()).toBe(2);

    // Simulate remove connection
    room.removeConnection({ peer: "peer-1" });
    expect(room.getFocusingPeerCount()).toBe(1);
    expect(room.getFocusingPeers()).toEqual([{ peerId: "peer-2", by: "Bob", status: "focusing" }]);
  });

  it("validates weather-sync payload and constructs broadcast message", () => {
    expect(p2pInternals.isWeatherSync).toBeDefined();
    expect(p2pInternals.VALID_WEATHER_MODES).toContain("fireflies");
    expect(p2pInternals.VALID_WEATHER_MODES).toContain("rain");

    expect(
      p2pInternals.isWeatherSync({
        type: "weather-sync",
        mode: "fireflies",
        by: "Arsen",
      }),
    ).toBe(true);

    // Invalid mode
    expect(
      p2pInternals.isWeatherSync({
        type: "weather-sync",
        mode: "tornado",
        by: "Arsen",
      }),
    ).toBe(false);

    // Empty or too long author
    expect(
      p2pInternals.isWeatherSync({
        type: "weather-sync",
        mode: "rain",
        by: "",
      }),
    ).toBe(false);

    expect(
      p2pInternals.isWeatherSync({
        type: "weather-sync",
        mode: "rain",
        by: "A".repeat(20),
      }),
    ).toBe(false);

    // sendWeatherSync host broadcast test
    const room = new P2PRoom({ role: "host", getSnapshot: () => ({ tips: [] }) });
    room.broadcast = vi.fn();
    const msg = room.sendWeatherSync({ mode: "fireflies", nickname: "房主小森" });
    expect(msg.type).toBe("weather-sync");
    expect(msg.mode).toBe("fireflies");
    expect(msg.by).toBe("房主小森");
    expect(room.broadcast).toHaveBeenCalledWith(msg);
  });

  it("validates and dispatches peer-status with herbariumStats and fireflies weather", () => {
    expect(p2pInternals.isPeerStatus).toBeDefined();

    // Valid without herbariumStats
    expect(
      p2pInternals.isPeerStatus({
        type: "peer-status",
        by: "Arsen",
        status: "focusing",
      }),
    ).toBe(true);

    // Valid with herbariumStats
    expect(
      p2pInternals.isPeerStatus({
        type: "peer-status",
        by: "Arsen",
        status: "focusing",
        herbariumStats: { harvests: 5, badges: 3, isMaster: true },
      }),
    ).toBe(true);

    // Invalid herbariumStats (harvests is not a number)
    expect(
      p2pInternals.isPeerStatus({
        type: "peer-status",
        by: "Arsen",
        status: "focusing",
        herbariumStats: { harvests: "five", badges: 3 },
      }),
    ).toBe(false);

    // sendStatus includes fireflies weather and herbariumStats
    const hostRoom = new P2PRoom({ role: "host", getSnapshot: () => ({ tips: [] }) });
    hostRoom.broadcast = vi.fn();
    const statusMsg = hostRoom.sendStatus("focusing", "Arsen", "sakura", "深度閱讀中", "fireflies", "deep", {
      harvests: 12,
      badges: 4,
      isMaster: true,
    });

    expect(statusMsg.type).toBe("peer-status");
    expect(statusMsg.weather).toBe("fireflies");
    expect(statusMsg.sprintPreset).toBe("deep");
    expect(statusMsg.herbariumStats).toEqual({
      harvests: 12,
      badges: 4,
      isMaster: true,
    });
    expect(hostRoom.broadcast).toHaveBeenCalledWith(statusMsg);
  });
});

describe("R7：收到的贈禮／回謝先清過才交給畫面和轉送", () => {
  const XSS = '<img src=x onerror="alert(1)">';
  it("bookmark-gift：長度限制、去控制字元、host 轉送清過的版本", () => {
    const room = new P2PRoom({ role: "host", getSnapshot: () => ({ tips: [] }) });
    room.broadcast = vi.fn();
    const seen = [];
    room.addEventListener("bookmark-gift", (e) => seen.push(e.detail));
    room.handleMessage(
      {
        version: 2,
        type: "bookmark-gift",
        bookmark: {
          plantKey: "rose",
          senderNickname: `${XSS}‮${"n".repeat(50)}`,
          personalInscription: "p".repeat(900),
          extra: 1,
        },
      },
      { peer: "peer-1" },
    );
    expect(seen).toHaveLength(1);
    expect(Array.from(seen[0].senderNickname).length).toBe(24);
    expect(seen[0].senderNickname).not.toContain("‮");
    expect(seen[0].personalInscription).toHaveLength(200);
    expect(seen[0]).not.toHaveProperty("extra");
    expect(room.broadcast.mock.calls[0][0].bookmark).toEqual(seen[0]);
  });

  it("bookmark-gratitude：同樣清過", () => {
    const room = new P2PRoom({ role: "host", getSnapshot: () => ({ tips: [] }) });
    room.broadcast = vi.fn();
    const seen = [];
    room.addEventListener("bookmark-gratitude", (e) => seen.push(e.detail));
    room.handleMessage(
      {
        version: 2,
        type: "bookmark-gratitude",
        gratitude: { senderNickname: "x".repeat(99), replyMessage: "r".repeat(999), plantKey: "../x" },
      },
      { peer: "peer-1" },
    );
    expect(seen[0]).toEqual({ senderNickname: "x".repeat(24), replyMessage: "r".repeat(120), plantKey: "" });
    expect(room.broadcast.mock.calls[0][0].gratitude).toEqual(seen[0]);
  });
});

describe("P2P 訊息型別白名單驗證與乾淨物件重建", () => {
  const createHostRoom = () => {
    const room = new P2PRoom({ getSnapshot: () => ({ tips: [] }) });
    room.role = "host";
    room.selfId = "host-1";
    room.broadcast = vi.fn();
    room.send = vi.fn();
    return room;
  };

  it("peer-reaction：拒收非白名單表情與超長暱稱，合法訊息僅派送與轉送乾淨欄位", () => {
    const room = createHostRoom();
    const seen = [];
    room.addEventListener("peer-reaction", (e) => seen.push(e.detail));

    room.handleMessage(
      { version: 2, type: "peer-reaction", emoji: "<img src=x>", by: "A".repeat(200) },
      { peer: "peer-1" },
    );
    room.handleMessage({ version: 2, type: "peer-reaction", emoji: "🔥", by: "" }, { peer: "peer-1" });
    expect(seen).toHaveLength(0);
    expect(room.broadcast).not.toHaveBeenCalled();

    room.handleMessage(
      { version: 2, type: "peer-reaction", emoji: "🔥", by: "小森", timestamp: 12345, extra: "drop-me" },
      { peer: "peer-1" },
    );
    expect(seen).toHaveLength(1);
    expect(seen[0]).toEqual({
      type: "peer-reaction",
      version: 2,
      emoji: "🔥",
      by: "小森",
      timestamp: 12345,
    });
    expect(seen[0]).not.toHaveProperty("extra");
    expect(room.broadcast.mock.calls[0][0]).toEqual(seen[0]);
  });

  it("peer-celebrate：拒收非法 kind 或無效暱稱，合法訊息移除多餘欄位", () => {
    const room = createHostRoom();
    const seen = [];
    room.addEventListener("peer-celebrate", (e) => seen.push(e.detail));

    room.handleMessage({ version: 2, type: "peer-celebrate", kind: "unknown", by: "夥伴" }, { peer: "peer-1" });
    room.handleMessage({ version: 2, type: "peer-celebrate", kind: "clap", by: "B".repeat(30) }, { peer: "peer-1" });
    expect(seen).toHaveLength(0);
    expect(room.broadcast).not.toHaveBeenCalled();

    room.handleMessage(
      { version: 2, type: "peer-celebrate", kind: "tea", by: "旅人", timestamp: 222, injected: true },
      { peer: "peer-1" },
    );
    expect(seen).toHaveLength(1);
    expect(seen[0]).toEqual({
      type: "peer-celebrate",
      version: 2,
      kind: "tea",
      by: "旅人",
      timestamp: 222,
    });
    expect(seen[0]).not.toHaveProperty("injected");
    expect(room.broadcast.mock.calls[0][0]).toEqual(seen[0]);
  });

  it("soundscape-sync：嚴格檢查軌道白名單與有限數值區間，拒收未知鍵並重建乾淨物件", () => {
    const room = createHostRoom();
    const seen = [];
    room.addEventListener("soundscape-sync", (e) => seen.push(e.detail));

    // Unknown track key
    room.handleMessage(
      { version: 2, type: "soundscape-sync", by: "host", tracks: { 'rain"><span id=x>': 0.5 } },
      { peer: "peer-1" },
    );
    // Out-of-range volume / non-finite values
    room.handleMessage(
      { version: 2, type: "soundscape-sync", by: "host", tracks: { rain: 5 } },
      { peer: "peer-1" },
    );
    room.handleMessage(
      { version: 2, type: "soundscape-sync", by: "host", tracks: { rain: Number.NaN } },
      { peer: "peer-1" },
    );
    // Invalid pan key / eq value / reverb preset
    room.handleMessage(
      { version: 2, type: "soundscape-sync", by: "host", tracks: { rain: 0.4 }, pans: { unknown_track: 0 } },
      { peer: "peer-1" },
    );
    room.handleMessage(
      {
        version: 2,
        type: "soundscape-sync",
        by: "host",
        tracks: { rain: 0.4 },
        eq: { bass: "bad", mid: 0, treble: 0 },
      },
      { peer: "peer-1" },
    );
    room.handleMessage(
      { version: 2, type: "soundscape-sync", by: "host", tracks: { rain: 0.4 }, reverb: { preset: "evil", wet: 0.2 } },
      { peer: "peer-1" },
    );
    expect(seen).toHaveLength(0);
    expect(room.broadcast).not.toHaveBeenCalled();

    // Valid soundscape-sync strips extra fields
    room.handleMessage(
      {
        version: 2,
        type: "soundscape-sync",
        by: "房主",
        name: "雨夜自習",
        tracks: { rain: 0.6, campfire: 0.25 },
        pans: { rain: -0.3 },
        coordinates: { rain: { x: -0.3, y: 0.5, extra: 9 } },
        distanceDamping: true,
        eq: { bass: 2, mid: 0, treble: -1, extra: 1 },
        reverb: { preset: "cabin", wet: 0.2, extra: 1 },
        timestamp: 333,
        extraTop: "strip",
      },
      { peer: "peer-1" },
    );
    expect(seen).toHaveLength(1);
    expect(seen[0]).toEqual({
      type: "soundscape-sync",
      version: 2,
      by: "房主",
      name: "雨夜自習",
      tracks: { rain: 0.6, campfire: 0.25 },
      pans: { rain: -0.3 },
      coordinates: { rain: { x: -0.3, y: 0.5 } },
      distanceDamping: true,
      eq: { bass: 2, mid: 0, treble: -1 },
      reverb: { preset: "cabin", wet: 0.2 },
      timestamp: 333,
    });
    expect(seen[0]).not.toHaveProperty("extraTop");
    expect(room.broadcast.mock.calls[0][0]).toEqual(seen[0]);
  });

  it("migration-data：拒收無效 bundle 與非法目標 ID，僅派送與轉送清洗後白名單欄位", () => {
    const room = createHostRoom();
    const targetConn = { peer: "peer-2", open: true };
    room.connections.set("peer-2", targetConn);
    const seen = [];
    room.addEventListener("migration-data", (e) => seen.push(e.detail));

    room.handleMessage({ version: 2, type: "migration-data", bundle: { app: "other" } }, { peer: "peer-1" });
    room.handleMessage(
      { version: 2, type: "migration-data", bundle: { app: "newworld-study-room" }, targetPeerId: "../bad" },
      { peer: "peer-1" },
    );
    expect(seen).toHaveLength(0);
    expect(room.send).not.toHaveBeenCalled();

    room.handleMessage(
      {
        version: 2,
        type: "migration-data",
        targetPeerId: "peer-2",
        fromPeerId: "spoofed-peer",
        timestamp: 444,
        extra: "strip",
        bundle: {
          app: "newworld-study-room",
          extraRoot: 1,
          profile: { nickname: "Alice\u0007", minutes: 25, evilProp: "x" },
          tasks: [
            { id: "t1", title: "讀書\u202E筆記", completed: false, targetPomodoros: 3, extra: 1 },
            { id: "", title: "invalid-no-id" },
          ],
          history: [
            {
              id: "h1",
              date: "2026-11-29",
              timestamp: "2026-11-29T02:00:00.000Z",
              durationMinutes: 25,
              plantHarvested: "rose",
              category: "read",
              rating: "flow",
              taskTitle: "章節筆記",
              note: "心得\u0000內容",
              extra: "strip",
            },
          ],
        },
      },
      { peer: "peer-1" },
    );
    expect(seen).toHaveLength(1);
    expect(seen[0].fromPeerId).toBe("peer-1");
    expect(seen[0].targetPeerId).toBe("peer-2");
    expect(seen[0]).not.toHaveProperty("extra");
    expect(seen[0].bundle).not.toHaveProperty("extraRoot");
    expect(seen[0].bundle.profile).not.toHaveProperty("evilProp");
    expect(seen[0].bundle.profile.nickname).toBe("Alice");
    expect(seen[0].bundle.tasks).toHaveLength(1);
    expect(seen[0].bundle.tasks[0].title).toBe("讀書筆記");
    expect(seen[0].bundle.tasks[0]).not.toHaveProperty("extra");
    expect(seen[0].bundle.history[0].note).toBe("心得內容");
    expect(seen[0].bundle.history[0]).not.toHaveProperty("extra");
    expect(room.send).toHaveBeenCalledWith(targetConn, seen[0]);
  });

  it("peer-interaction / weather-sync / timer-sync / bookmark-gift 均重建乾淨物件不轉傳多餘欄位", () => {
    const hostRoom = createHostRoom();
    const interactions = [];
    const weathers = [];
    hostRoom.addEventListener("peer-interaction", (e) => interactions.push(e.detail));
    hostRoom.addEventListener("weather-sync", (e) => weathers.push(e.detail));

    hostRoom.handleMessage(
      { version: 2, type: "peer-interaction", action: "clink", by: "小森", timestamp: 500, extra: 1 },
      { peer: "peer-1" },
    );
    expect(interactions[0]).toEqual({
      type: "peer-interaction",
      version: 2,
      action: "clink",
      by: "小森",
      timestamp: 500,
    });
    expect(hostRoom.broadcast.mock.calls[0][0]).toEqual(interactions[0]);

    hostRoom.handleMessage(
      { version: 2, type: "weather-sync", mode: "rain", by: "房主", timestamp: 600, extra: 2 },
      { peer: "peer-1" },
    );
    expect(weathers[0]).toEqual({ type: "weather-sync", version: 2, mode: "rain", by: "房主", timestamp: 600 });
    expect(hostRoom.broadcast.mock.calls[1][0]).toEqual(weathers[0]);

    hostRoom.handleMessage(
      {
        version: 2,
        type: "bookmark-gift",
        extraTop: 3,
        bookmark: { plantKey: "rose", senderNickname: "Alice" },
      },
      { peer: "peer-1" },
    );
    expect(hostRoom.broadcast.mock.calls[2][0]).not.toHaveProperty("extraTop");

    const guestRoom = new P2PRoom({ getSnapshot: () => ({ tips: [] }) });
    guestRoom.role = "guest";
    const timers = [];
    guestRoom.addEventListener("timer-sync", (e) => timers.push(e.detail));
    guestRoom.handleMessage(
      {
        version: 2,
        type: "timer-sync",
        mode: "focus",
        remaining: 900,
        isRunning: true,
        cycleRound: 2,
        timestamp: 700,
        extra: 4,
      },
      { peer: "host-1" },
    );
    expect(timers[0]).toEqual({
      type: "timer-sync",
      version: 2,
      mode: "focus",
      remaining: 900,
      isRunning: true,
      cycleRound: 2,
      timestamp: 700,
    });
  });

  it("peer-status 與 bookmark-gratitude：陣列型別 plant／plantKey 不得繞過字串檢查", () => {
    const hostRoom = createHostRoom();
    const statuses = [];
    const gratitudes = [];
    hostRoom.addEventListener("peer-status", (e) => statuses.push(e.detail));
    hostRoom.addEventListener("bookmark-gratitude", (e) => gratitudes.push(e.detail));

    hostRoom.handleMessage(
      { version: 2, type: "peer-status", by: "Alice", status: "focusing", plant: ["rose"] },
      { peer: "peer-1" },
    );
    expect(statuses).toHaveLength(1);
    expect(typeof statuses[0].plant).toBe("string");
    expect(Array.isArray(statuses[0].plant)).toBe(false);
    expect(statuses[0].plant).toBe("rose");
    expect(typeof hostRoom.broadcast.mock.calls[0][0].plant).toBe("string");

    hostRoom.handleMessage(
      {
        version: 2,
        type: "bookmark-gratitude",
        gratitude: { senderNickname: "Alice", plantKey: ["rose"], replyMessage: ["hi"] },
      },
      { peer: "peer-1" },
    );
    expect(gratitudes).toHaveLength(1);
    expect(typeof gratitudes[0].plantKey).toBe("string");
    expect(Array.isArray(gratitudes[0].plantKey)).toBe(false);
    expect(gratitudes[0].plantKey).toBe("");
    expect(gratitudes[0].replyMessage).toBe("");
    expect(hostRoom.broadcast.mock.calls[1][0].gratitude).toEqual(gratitudes[0]);
  });

  it("tip／snapshot：createdAt 只接受有限數值，拒收 null／空字串／false／空陣列／數字字串／NaN", () => {
    const invalidValues = [null, "", false, [], "123", Number.NaN, Number.POSITIVE_INFINITY];
    for (const bad of invalidValues) {
      expect(p2pInternals.isTip({ id: "t1", by: "A", text: "加油", createdAt: bad })).toBe(false);
    }

    const hostRoom = createHostRoom();
    const hostTips = [];
    hostRoom.addEventListener("tip", (e) => hostTips.push(e.detail));
    for (const bad of invalidValues) {
      hostRoom.handleMessage(
        { version: 2, type: "tip", tip: { id: "t-bad", by: "A", text: "加油", createdAt: bad } },
        { peer: "peer-1" },
      );
    }
    expect(hostTips).toHaveLength(0);
    expect(hostRoom.broadcast).not.toHaveBeenCalled();

    const guestRoom = new P2PRoom({ getSnapshot: () => ({ tips: [] }) });
    guestRoom.role = "guest";
    const snapshots = [];
    guestRoom.addEventListener("snapshot", (e) => snapshots.push(e.detail));
    guestRoom.handleMessage(
      {
        version: 2,
        type: "snapshot",
        roomName: "自習室",
        tips: [
          ...invalidValues.map((bad, idx) => ({ id: `bad-${idx}`, by: "A", text: "無效", createdAt: bad })),
          { id: "ok-1", by: "A", text: "有效", createdAt: 1000 },
        ],
      },
      { peer: "host-1" },
    );
    expect(snapshots).toHaveLength(1);
    expect(snapshots[0].tips).toEqual([{ id: "ok-1", by: "A", text: "有效", createdAt: 1000 }]);
  });

  it("presence：count 只接受有限數值，拒收數字字串與非數值", () => {
    const guestRoom = new P2PRoom({ getSnapshot: () => ({ tips: [] }) });
    guestRoom.role = "guest";
    const counts = [];
    guestRoom.addEventListener("presence", (e) => counts.push(e.detail));

    for (const bad of ["3", null, "", false, [], Number.NaN, Number.POSITIVE_INFINITY]) {
      guestRoom.handleMessage({ version: 2, type: "presence", count: bad }, { peer: "host-1" });
    }
    expect(counts).toHaveLength(0);

    guestRoom.handleMessage({ version: 2, type: "presence", count: 3 }, { peer: "host-1" });
    expect(counts).toEqual([3]);
  });

  it("peer-status：herbariumStats.isMaster 只接受布林或省略，拒收字串與非布林", () => {
    for (const bad of ["false", "true", 1, 0, null, []]) {
      expect(
        p2pInternals.isPeerStatus({
          type: "peer-status",
          by: "Alice",
          status: "focusing",
          herbariumStats: { harvests: 5, badges: 3, isMaster: bad },
        }),
      ).toBe(false);
    }

    const hostRoom = createHostRoom();
    const statuses = [];
    hostRoom.addEventListener("peer-status", (e) => statuses.push(e.detail));
    hostRoom.handleMessage(
      {
        version: 2,
        type: "peer-status",
        by: "Alice",
        status: "focusing",
        herbariumStats: { harvests: 5, badges: 3, isMaster: "false" },
      },
      { peer: "peer-1" },
    );
    expect(statuses).toHaveLength(0);
    expect(hostRoom.broadcast).not.toHaveBeenCalled();

    hostRoom.handleMessage(
      {
        version: 2,
        type: "peer-status",
        by: "Alice",
        status: "focusing",
        herbariumStats: { harvests: 5, badges: 3 },
      },
      { peer: "peer-1" },
    );
    expect(statuses).toHaveLength(1);
    expect(statuses[0].herbariumStats).toEqual({ harvests: 5, badges: 3, isMaster: false });
  });
});
