import { Peer } from "peerjs";
import { AMBIENT_SOUND_TYPES, ACOUSTIC_PRESETS } from "./ambient-sound.js";
import { cleanText, GIFT_LIMITS, sanitizeGift } from "./gift-card.js";
import { sanitizeMigrationBundle } from "./safe-render.js";

const MESSAGE_VERSION = 2;
const MAX_TIPS_IN_SNAPSHOT = 40;
const MAX_ROOM_MEMBERS = 8;
const TIP_RATE_WINDOW_MS = 10_000;
const TIP_RATE_LIMIT = 6;
const OUTBOX_RETRY_MS = 5_000;

const CELEBRATION_KINDS = ["clap", "tea", "highfive"];
const REACTION_EMOJIS = ["💡", "🔥", "☕", "✨", "💯", "🌱"];
const INTERACTION_ACTIONS = ["clink", "knock"];
const VALID_WEATHER_MODES = ["clear", "rain", "snow", "leaves", "stars", "fireflies"];
const VALID_STATUS_WEATHERS = ["auto", "rain", "snow", "leaves", "clear", "fireflies"];
const VALID_SPRINT_PRESETS = ["classic", "deep", "sprint", "ultradian", "custom"];
const VALID_SOUND_TRACKS = new Set(AMBIENT_SOUND_TYPES);
const VALID_REVERB_PRESETS = new Set(["custom", ...Object.keys(ACOUSTIC_PRESETS)]);

function isPlainObject(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isTip(value) {
  return Boolean(
    isPlainObject(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    value.id.length <= 80 &&
    typeof value.by === "string" &&
    value.by.length > 0 &&
    value.by.length <= 18 &&
    typeof value.text === "string" &&
    value.text.trim().length > 0 &&
    value.text.length <= 72 &&
    typeof value.createdAt === "number" &&
    Number.isFinite(value.createdAt),
  );
}

function publicTip(tip) {
  return {
    id: tip.id,
    by: cleanText(tip.by, 18),
    text: cleanText(tip.text, 72),
    createdAt: tip.createdAt,
  };
}

function isTimerSync(msg) {
  return Boolean(
    msg &&
    msg.type === "timer-sync" &&
    ["focus", "shortBreak", "longBreak"].includes(msg.mode) &&
    Number.isFinite(msg.remaining) &&
    msg.remaining >= 0 &&
    msg.remaining <= 86_400 &&
    typeof msg.isRunning === "boolean" &&
    Number.isInteger(msg.cycleRound) &&
    msg.cycleRound >= 1 &&
    msg.cycleRound <= 4,
  );
}

function isCelebration(msg) {
  return Boolean(
    msg &&
    msg.type === "peer-celebrate" &&
    CELEBRATION_KINDS.includes(msg.kind) &&
    typeof msg.by === "string" &&
    msg.by.length > 0 &&
    msg.by.length <= 18 &&
    cleanText(msg.by, 18).length > 0,
  );
}

function isReaction(msg) {
  return Boolean(
    msg &&
    msg.type === "peer-reaction" &&
    REACTION_EMOJIS.includes(msg.emoji) &&
    typeof msg.by === "string" &&
    msg.by.length > 0 &&
    msg.by.length <= 18 &&
    cleanText(msg.by, 18).length > 0,
  );
}

function isInteraction(msg) {
  return Boolean(
    msg &&
    msg.type === "peer-interaction" &&
    INTERACTION_ACTIONS.includes(msg.action) &&
    typeof msg.by === "string" &&
    msg.by.length > 0 &&
    msg.by.length <= 18 &&
    cleanText(msg.by, 18).length > 0,
  );
}

function isPeerStatus(msg) {
  return Boolean(
    msg &&
    msg.type === "peer-status" &&
    typeof msg.by === "string" &&
    msg.by.length > 0 &&
    msg.by.length <= 18 &&
    cleanText(msg.by, 18).length > 0 &&
    typeof msg.status === "string" &&
    msg.status.length <= 20 &&
    (msg.herbariumStats === undefined ||
      msg.herbariumStats === null ||
      (isPlainObject(msg.herbariumStats) &&
        typeof msg.herbariumStats.harvests === "number" &&
        Number.isFinite(msg.herbariumStats.harvests) &&
        typeof msg.herbariumStats.badges === "number" &&
        Number.isFinite(msg.herbariumStats.badges) &&
        (msg.herbariumStats.isMaster === undefined || typeof msg.herbariumStats.isMaster === "boolean"))),
  );
}

function sanitizeSoundscapeSync(msg) {
  if (!isPlainObject(msg) || msg.type !== "soundscape-sync") return null;
  if (typeof msg.by !== "string" || msg.by.length === 0 || msg.by.length > 18) return null;
  const by = cleanText(msg.by, 18);
  if (!by) return null;
  if (msg.name !== undefined && typeof msg.name !== "string") return null;
  if (msg.distanceDamping !== undefined && msg.distanceDamping !== null && typeof msg.distanceDamping !== "boolean") {
    return null;
  }
  if (!isPlainObject(msg.tracks)) return null;

  const tracks = {};
  for (const [key, val] of Object.entries(msg.tracks)) {
    if (!VALID_SOUND_TRACKS.has(key)) return null;
    if (typeof val !== "number" || !Number.isFinite(val) || val < 0 || val > 1) return null;
    tracks[key] = val;
  }

  let pans = {};
  if (msg.pans !== undefined && msg.pans !== null) {
    if (!isPlainObject(msg.pans)) return null;
    pans = {};
    for (const [key, val] of Object.entries(msg.pans)) {
      if (!VALID_SOUND_TRACKS.has(key)) return null;
      if (typeof val !== "number" || !Number.isFinite(val) || val < -1 || val > 1) return null;
      pans[key] = val;
    }
  }

  let coordinates = null;
  if (msg.coordinates !== undefined && msg.coordinates !== null) {
    if (!isPlainObject(msg.coordinates)) return null;
    coordinates = {};
    for (const [key, coord] of Object.entries(msg.coordinates)) {
      if (!VALID_SOUND_TRACKS.has(key) || !isPlainObject(coord)) return null;
      if (
        typeof coord.x !== "number" ||
        !Number.isFinite(coord.x) ||
        coord.x < -1 ||
        coord.x > 1 ||
        typeof coord.y !== "number" ||
        !Number.isFinite(coord.y) ||
        coord.y < -1 ||
        coord.y > 1
      ) {
        return null;
      }
      coordinates[key] = { x: coord.x, y: coord.y };
    }
  }

  let eq = null;
  if (msg.eq !== undefined && msg.eq !== null) {
    if (!isPlainObject(msg.eq)) return null;
    eq = {};
    for (const band of ["bass", "mid", "treble"]) {
      if (msg.eq[band] === undefined) continue;
      const val = msg.eq[band];
      if (typeof val !== "number" || !Number.isFinite(val) || val < -12 || val > 12) return null;
      eq[band] = val;
    }
  }

  let reverb = null;
  if (msg.reverb !== undefined && msg.reverb !== null) {
    if (!isPlainObject(msg.reverb)) return null;
    reverb = {};
    if (msg.reverb.preset !== undefined) {
      if (typeof msg.reverb.preset !== "string" || !VALID_REVERB_PRESETS.has(msg.reverb.preset)) return null;
      reverb.preset = msg.reverb.preset;
    }
    if (msg.reverb.wet !== undefined) {
      const wet = msg.reverb.wet;
      if (typeof wet !== "number" || !Number.isFinite(wet) || wet < 0 || wet > 1) return null;
      reverb.wet = wet;
    }
    if (msg.reverb.duration !== undefined) {
      const duration = msg.reverb.duration;
      if (typeof duration !== "number" || !Number.isFinite(duration) || duration < 0.2 || duration > 4.0) return null;
      reverb.duration = duration;
    }
    if (msg.reverb.decay !== undefined) {
      const decay = msg.reverb.decay;
      if (typeof decay !== "number" || !Number.isFinite(decay) || decay < 0.5 || decay > 5.0) return null;
      reverb.decay = decay;
    }
  }

  return {
    type: "soundscape-sync",
    version: MESSAGE_VERSION,
    by,
    name: cleanText(msg.name || "房主音景", 30) || "房主音景",
    tracks,
    pans,
    coordinates,
    distanceDamping: typeof msg.distanceDamping === "boolean" ? msg.distanceDamping : null,
    eq,
    reverb,
    timestamp: Number.isFinite(msg.timestamp) ? msg.timestamp : Date.now(),
  };
}

function isSoundscapeSync(msg) {
  return sanitizeSoundscapeSync(msg) !== null;
}

function isMigrationData(msg) {
  if (!isPlainObject(msg) || msg.type !== "migration-data") return false;
  if (msg.targetPeerId !== undefined && msg.targetPeerId !== null && !safeHostId(msg.targetPeerId)) {
    return false;
  }
  return sanitizeMigrationBundle(msg.bundle) !== null;
}

function isWeatherSync(msg) {
  return Boolean(
    msg &&
    msg.type === "weather-sync" &&
    typeof msg.mode === "string" &&
    VALID_WEATHER_MODES.includes(msg.mode) &&
    typeof msg.by === "string" &&
    msg.by.length > 0 &&
    msg.by.length <= 18 &&
    cleanText(msg.by, 18).length > 0,
  );
}

function isBookmarkGift(msg) {
  return Boolean(
    msg &&
    msg.type === "bookmark-gift" &&
    msg.bookmark &&
    typeof msg.bookmark === "object" &&
    typeof msg.bookmark.plantKey === "string" &&
    typeof msg.bookmark.senderNickname === "string",
  );
}

function isBookmarkGratitude(msg) {
  return Boolean(
    msg &&
    msg.type === "bookmark-gratitude" &&
    msg.gratitude &&
    typeof msg.gratitude === "object" &&
    typeof msg.gratitude.senderNickname === "string",
  );
}

function safeHostId(value) {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(value) ? value : "";
}

function safeRoomToken(value) {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{32,128}$/.test(value) ? value : "";
}

function createRoomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function roomParams(url = new URL(location.href)) {
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""));
  return {
    hostId: safeHostId(url.searchParams.get("host")),
    token: safeRoomToken(hash.get("token")),
  };
}

function validIceServers(value) {
  return (
    Array.isArray(value) &&
    value.every((server) => server && (typeof server.urls === "string" || Array.isArray(server.urls)))
  );
}

async function loadIceServers(fetchImpl = fetch) {
  const fallback = [{ urls: "stun:stun.cloudflare.com:3478" }];
  const endpoint = import.meta.env.VITE_TURN_CREDENTIALS_URL;
  if (!endpoint) return fallback;

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 4_000);
  try {
    const response = await fetchImpl(endpoint, { credentials: "same-origin", signal: controller.signal });
    if (!response.ok) return fallback;
    const payload = await response.json();
    return validIceServers(payload.iceServers) ? payload.iceServers : fallback;
  } catch {
    return fallback;
  } finally {
    window.clearTimeout(timeout);
  }
}

async function peerOptions(fetchImpl) {
  const options = {
    debug: import.meta.env.DEV ? 1 : 0,
    config: { iceServers: await loadIceServers(fetchImpl) },
  };
  if (import.meta.env.VITE_PEER_HOST) {
    options.host = import.meta.env.VITE_PEER_HOST;
    options.port = Number(import.meta.env.VITE_PEER_PORT) || 443;
    options.path = import.meta.env.VITE_PEER_PATH || "/";
    options.secure = import.meta.env.VITE_PEER_SECURE !== "false";
    options.key = import.meta.env.VITE_PEER_KEY || "peerjs";
  }
  return options;
}

export class P2PRoom extends EventTarget {
  constructor({ getSnapshot, fetchImpl = fetch }) {
    super();
    const params = roomParams();
    this.getSnapshot = getSnapshot;
    this.fetchImpl = fetchImpl;
    this.peer = null;
    this.selfId = "";
    this.hostId = params.hostId;
    this.roomToken = this.hostId ? params.token : createRoomToken();
    this.role = this.hostId ? "guest" : "host";
    this.connections = new Map();
    this.seen = new Set();
    this.pendingTips = new Map();
    this.rateWindows = new Map();
    this.peerStatuses = new Map();
    this.retryTimer = null;
    this.reconnectTimer = null;
    this.destroyed = false;
  }

  async start() {
    if (this.role === "guest" && !this.roomToken) {
      throw new Error("邀請連結缺少房間安全 token");
    }
    this.emitStatus("connecting", "正在連接 P2P 房間");
    this.peer = new Peer(undefined, await peerOptions(this.fetchImpl));
    this.peer.on("open", (id) => this.handlePeerOpen(id));
    this.peer.on("connection", (connection) => this.handleIncomingConnection(connection));
    this.peer.on("disconnected", () => {
      this.emitStatus("connecting", "訊號中斷，正在重新連線");
      if (!this.peer.destroyed) this.peer.reconnect();
    });
    this.peer.on("error", (error) => this.handlePeerError(error));
    this.retryTimer = window.setInterval(() => this.flushOutbox(), OUTBOX_RETRY_MS);
  }

  handleIncomingConnection(connection) {
    const metadata = connection.metadata || {};
    const authorized =
      this.role === "host" &&
      metadata.app === "newworld-study-room" &&
      metadata.version === MESSAGE_VERSION &&
      metadata.token === this.roomToken;
    if (!authorized || this.connections.size >= MAX_ROOM_MEMBERS - 1) {
      connection.close();
      this.dispatchEvent(
        new CustomEvent("security-event", { detail: authorized ? "房間人數已滿" : "已拒絕未授權連線" }),
      );
      return;
    }
    this.bindConnection(connection);
  }

  handlePeerOpen(id) {
    this.selfId = id;
    if (this.role === "host") {
      this.hostId = id;
      this.emitStatus("online", "房間已開啟，等待夥伴加入");
      this.emitPresence(1);
      this.dispatchEvent(new CustomEvent("ready", { detail: this.getRoomInfo() }));
      return;
    }

    this.emitStatus("connecting", "正在加入夥伴的小木屋");
    this.connectToHost();
    this.dispatchEvent(new CustomEvent("ready", { detail: this.getRoomInfo() }));
  }

  connectToHost() {
    if (this.destroyed || !this.peer?.open || this.connections.get(this.hostId)?.open) return;
    const connection = this.peer.connect(this.hostId, {
      reliable: true,
      serialization: "json",
      metadata: {
        app: "newworld-study-room",
        version: MESSAGE_VERSION,
        token: this.roomToken,
      },
    });
    this.bindConnection(connection);
  }

  bindConnection(connection) {
    if (this.connections.has(connection.peer)) this.connections.get(connection.peer).close();
    this.connections.set(connection.peer, connection);
    connection.on("open", () => {
      if (this.role === "host") {
        const snapshot = this.getSnapshot();
        this.send(connection, {
          type: "snapshot",
          version: MESSAGE_VERSION,
          roomName: String(snapshot.roomName || "Study Room").slice(0, 24),
          tips: snapshot.tips.slice(0, MAX_TIPS_IN_SNAPSHOT).map(publicTip),
        });
        this.broadcastPresence();
        this.emitStatus("online", `${this.connections.size + 1} 人正在伴讀`);
      } else {
        this.emitStatus("online", "已加入 P2P 伴讀房");
        this.emitPresence(2);
        this.flushOutbox();
      }
    });
    connection.on("data", (message) => this.handleMessage(message, connection));
    connection.on("close", () => this.removeConnection(connection));
    connection.on("error", () => this.removeConnection(connection));
  }

  handleMessage(message, source) {
    if (!isPlainObject(message) || message.version !== MESSAGE_VERSION) return;
    if (message.type === "snapshot" && this.role === "guest") {
      const tips = Array.isArray(message.tips)
        ? message.tips.slice(0, MAX_TIPS_IN_SNAPSHOT).filter(isTip).map(publicTip)
        : [];
      const roomName =
        typeof message.roomName === "string" ? cleanText(message.roomName, 24) || "Study Room" : "Study Room";
      this.dispatchEvent(new CustomEvent("snapshot", { detail: { roomName, tips } }));
      return;
    }
    if (message.type === "room-meta" && this.role === "guest") {
      const roomName =
        typeof message.roomName === "string" ? cleanText(message.roomName, 24) || "Study Room" : "Study Room";
      this.dispatchEvent(new CustomEvent("room-meta", { detail: { roomName } }));
      return;
    }
    if (message.type === "presence" && this.role === "guest") {
      if (typeof message.count !== "number" || !Number.isFinite(message.count)) return;
      this.emitPresence(Math.max(1, Math.min(MAX_ROOM_MEMBERS, Math.floor(message.count))));
      return;
    }
    if (
      message.type === "tip-ack" &&
      this.role === "guest" &&
      typeof message.id === "string" &&
      message.id.length > 0 &&
      message.id.length <= 80
    ) {
      if (this.pendingTips.delete(message.id)) {
        this.dispatchEvent(new CustomEvent("tip-delivery", { detail: { id: message.id, delivery: "sent" } }));
      }
      return;
    }
    if (message.type === "peer-status" && isPeerStatus(message)) {
      const effectivePeerId = safeHostId(source?.peer || message.peerId || "");
      const sanitizedStats = isPlainObject(message.herbariumStats)
        ? {
            harvests: Math.max(0, Math.floor(message.herbariumStats.harvests)),
            badges: Math.max(0, Math.floor(message.herbariumStats.badges)),
            isMaster: message.herbariumStats.isMaster === true,
          }
        : null;
      const sanitized = {
        type: "peer-status",
        version: MESSAGE_VERSION,
        peerId: effectivePeerId,
        by: cleanText(message.by, 18) || "夥伴",
        status: cleanText(message.status || "idle", 20) || "idle",
        plant:
          typeof message.plant === "string" && /^[a-zA-Z0-9_-]{1,24}$/.test(message.plant) ? message.plant : "rose",
        intention: typeof message.intention === "string" ? cleanText(message.intention, 48) : "",
        weather: VALID_STATUS_WEATHERS.includes(message.weather) ? message.weather : "auto",
        sprintPreset: VALID_SPRINT_PRESETS.includes(message.sprintPreset) ? message.sprintPreset : "classic",
        ...(sanitizedStats ? { herbariumStats: sanitizedStats } : {}),
        timestamp: Number.isFinite(message.timestamp) ? message.timestamp : Date.now(),
      };
      if (effectivePeerId) {
        this.peerStatuses.set(effectivePeerId, sanitized);
      }
      this.dispatchEvent(new CustomEvent("peer-status", { detail: sanitized }));
      if (this.role === "host") {
        this.broadcast(sanitized, source?.peer);
      }
      return;
    }
    if (message.type === "peer-celebrate" && isCelebration(message)) {
      const sanitized = {
        type: "peer-celebrate",
        version: MESSAGE_VERSION,
        kind: message.kind,
        by: cleanText(message.by, 18),
        timestamp: Number.isFinite(message.timestamp) ? message.timestamp : Date.now(),
      };
      this.dispatchEvent(new CustomEvent("peer-celebrate", { detail: sanitized }));
      if (this.role === "host") {
        this.broadcast(sanitized, source?.peer);
      }
      return;
    }
    if (message.type === "peer-reaction" && isReaction(message)) {
      const sanitized = {
        type: "peer-reaction",
        version: MESSAGE_VERSION,
        emoji: message.emoji,
        by: cleanText(message.by, 18),
        timestamp: Number.isFinite(message.timestamp) ? message.timestamp : Date.now(),
      };
      this.dispatchEvent(new CustomEvent("peer-reaction", { detail: sanitized }));
      if (this.role === "host") {
        this.broadcast(sanitized, source?.peer);
      }
      return;
    }
    if (message.type === "peer-interaction" && isInteraction(message)) {
      const sanitized = {
        type: "peer-interaction",
        version: MESSAGE_VERSION,
        action: message.action,
        by: cleanText(message.by, 18),
        timestamp: Number.isFinite(message.timestamp) ? message.timestamp : Date.now(),
      };
      this.dispatchEvent(new CustomEvent("peer-interaction", { detail: sanitized }));
      if (this.role === "host") {
        this.broadcast(sanitized, source?.peer);
      }
      return;
    }
    if (message.type === "migration-data" && isMigrationData(message)) {
      const cleanBundle = sanitizeMigrationBundle(message.bundle);
      if (!cleanBundle) return;
      const targetPeerId =
        message.targetPeerId !== undefined && message.targetPeerId !== null ? safeHostId(message.targetPeerId) : null;
      const sanitized = {
        type: "migration-data",
        version: MESSAGE_VERSION,
        bundle: cleanBundle,
        fromPeerId: safeHostId(source?.peer || message.fromPeerId || ""),
        targetPeerId,
        timestamp: Number.isFinite(message.timestamp) ? message.timestamp : Date.now(),
      };
      this.dispatchEvent(new CustomEvent("migration-data", { detail: sanitized }));
      if (this.role === "host" && targetPeerId && targetPeerId !== this.selfId) {
        const target = this.connections.get(targetPeerId);
        if (target) this.send(target, sanitized);
      }
      return;
    }
    if (message.type === "timer-sync" && this.role === "guest" && isTimerSync(message)) {
      const sanitized = {
        type: "timer-sync",
        version: MESSAGE_VERSION,
        mode: message.mode,
        remaining: Math.max(0, Math.floor(message.remaining)),
        isRunning: message.isRunning,
        cycleRound: message.cycleRound,
        timestamp: Number.isFinite(message.timestamp) ? message.timestamp : Date.now(),
      };
      this.dispatchEvent(new CustomEvent("timer-sync", { detail: sanitized }));
      return;
    }
    if (message.type === "soundscape-sync") {
      const sanitized = sanitizeSoundscapeSync(message);
      if (!sanitized) return;
      this.dispatchEvent(new CustomEvent("soundscape-sync", { detail: sanitized }));
      if (this.role === "host") {
        this.broadcast(sanitized, source?.peer);
      }
      return;
    }
    if (message.type === "weather-sync" && isWeatherSync(message)) {
      const sanitized = {
        type: "weather-sync",
        version: MESSAGE_VERSION,
        by: cleanText(message.by, 18),
        mode: message.mode,
        timestamp: Number.isFinite(message.timestamp) ? message.timestamp : Date.now(),
      };
      this.dispatchEvent(new CustomEvent("weather-sync", { detail: sanitized }));
      if (this.role === "host") {
        this.broadcast(sanitized, source?.peer);
      }
      return;
    }
    if (message.type === "bookmark-gift" && isBookmarkGift(message)) {
      const bookmark = sanitizeGift(message.bookmark);
      this.dispatchEvent(new CustomEvent("bookmark-gift", { detail: bookmark }));
      if (this.role === "host") {
        this.broadcast({ type: "bookmark-gift", version: MESSAGE_VERSION, bookmark }, source?.peer);
      }
      return;
    }
    if (message.type === "bookmark-gratitude" && isBookmarkGratitude(message)) {
      const g = message.gratitude;
      const gratitude = {
        senderNickname: cleanText(g.senderNickname, GIFT_LIMITS.senderNickname),
        plantKey: typeof g.plantKey === "string" && /^[a-zA-Z0-9_-]{1,40}$/.test(g.plantKey) ? g.plantKey : "",
        replyMessage: typeof g.replyMessage === "string" ? cleanText(g.replyMessage, GIFT_LIMITS.quote) : "",
      };
      this.dispatchEvent(new CustomEvent("bookmark-gratitude", { detail: gratitude }));
      if (this.role === "host") {
        this.broadcast({ type: "bookmark-gratitude", version: MESSAGE_VERSION, gratitude }, source?.peer);
      }
      return;
    }
    if (message.type !== "tip" || !isTip(message.tip)) return;

    const tip = publicTip(message.tip);
    if (this.role === "host") {
      if (!this.allowTipFrom(source?.peer)) {
        this.dispatchEvent(new CustomEvent("security-event", { detail: "已限制過於頻繁的 Tip" }));
        return;
      }
      this.send(source, { type: "tip-ack", version: MESSAGE_VERSION, id: tip.id });
      if (this.seen.has(tip.id)) return;
      this.seen.add(tip.id);
      this.dispatchEvent(new CustomEvent("tip", { detail: tip }));
      this.broadcast({ type: "tip", version: MESSAGE_VERSION, tip }, source?.peer);
      return;
    }

    if (this.seen.has(tip.id)) return;
    this.seen.add(tip.id);
    this.dispatchEvent(new CustomEvent("tip", { detail: tip }));
  }

  allowTipFrom(peerId) {
    const now = Date.now();
    const windowStart = now - TIP_RATE_WINDOW_MS;
    const recent = (this.rateWindows.get(peerId) || []).filter((time) => time > windowStart);
    if (recent.length >= TIP_RATE_LIMIT) return false;
    recent.push(now);
    this.rateWindows.set(peerId, recent);
    return true;
  }

  sendTip(tip) {
    if (!isTip(tip)) return false;
    const cleanTip = publicTip(tip);
    this.seen.add(cleanTip.id);
    const message = { type: "tip", version: MESSAGE_VERSION, tip: cleanTip };
    if (this.role === "host") {
      this.broadcast(message);
      return true;
    }
    this.pendingTips.set(cleanTip.id, cleanTip);
    const host = this.connections.get(this.hostId);
    return this.send(host, message);
  }

  restoreOutbox(tips) {
    tips.filter(isTip).forEach((tip) => this.pendingTips.set(tip.id, publicTip(tip)));
    this.flushOutbox();
  }

  flushOutbox() {
    if (this.role !== "guest" || !this.pendingTips.size) return;
    const host = this.connections.get(this.hostId);
    if (!host?.open) return;
    this.pendingTips.forEach((tip) => this.send(host, { type: "tip", version: MESSAGE_VERSION, tip }));
  }

  sendRoomMeta(roomName) {
    if (this.role !== "host") return;
    this.broadcast({ type: "room-meta", version: MESSAGE_VERSION, roomName: String(roomName).trim().slice(0, 24) });
  }

  sendStatus(
    status,
    nickname,
    plant,
    intention = "",
    weather = "auto",
    sprintPreset = "classic",
    herbariumStats = null,
  ) {
    const validWeather = ["auto", "rain", "snow", "leaves", "clear", "fireflies"].includes(weather) ? weather : "auto";
    const validPreset = ["classic", "deep", "sprint", "ultradian", "custom"].includes(sprintPreset)
      ? sprintPreset
      : "classic";
    const sanitizedStats =
      herbariumStats && typeof herbariumStats === "object"
        ? {
            harvests: Math.max(0, Math.floor(Number(herbariumStats.harvests) || 0)),
            badges: Math.max(0, Math.floor(Number(herbariumStats.badges) || 0)),
            isMaster: Boolean(herbariumStats.isMaster),
          }
        : null;
    const msg = {
      type: "peer-status",
      version: MESSAGE_VERSION,
      peerId: this.peer?.id || "",
      by: String(nickname || "夥伴").slice(0, 18),
      status: String(status || "idle").slice(0, 20),
      plant: String(plant || "rose").slice(0, 20),
      intention: String(intention || "").slice(0, 48),
      weather: validWeather,
      sprintPreset: validPreset,
      ...(sanitizedStats ? { herbariumStats: sanitizedStats } : {}),
      timestamp: Date.now(),
    };
    if (this.role === "host") {
      this.broadcast(msg);
    } else {
      const host = this.connections.get(this.hostId);
      this.send(host, msg);
    }
    return msg;
  }

  sendCelebration(kind = "clap", by = "夥伴") {
    const msg = {
      type: "peer-celebrate",
      version: MESSAGE_VERSION,
      kind: ["clap", "tea", "highfive"].includes(kind) ? kind : "clap",
      by: String(by || "夥伴").slice(0, 18),
      timestamp: Date.now(),
    };
    if (this.role === "host") {
      this.broadcast(msg);
    } else {
      const host = this.connections.get(this.hostId);
      this.send(host, msg);
    }
    return msg;
  }

  sendReaction(emoji = "🔥", by = "夥伴") {
    const allowed = ["💡", "🔥", "☕", "✨", "💯", "🌱"];
    const cleanEmoji = allowed.includes(emoji) ? emoji : "🔥";
    const msg = {
      type: "peer-reaction",
      version: MESSAGE_VERSION,
      emoji: cleanEmoji,
      by: String(by || "夥伴").slice(0, 18),
      timestamp: Date.now(),
    };
    if (this.role === "host") {
      this.broadcast(msg);
    } else {
      const host = this.connections.get(this.hostId);
      this.send(host, msg);
    }
    return msg;
  }

  sendInteraction(action = "clink", by = "夥伴") {
    const msg = {
      type: "peer-interaction",
      version: MESSAGE_VERSION,
      action: ["clink", "knock"].includes(action) ? action : "clink",
      by: String(by || "夥伴").slice(0, 18),
      timestamp: Date.now(),
    };
    if (this.role === "host") {
      this.broadcast(msg);
    } else {
      const host = this.connections.get(this.hostId);
      this.send(host, msg);
    }
    return msg;
  }

  sendMigrationData(bundle, targetPeerId = null) {
    const msg = {
      type: "migration-data",
      version: MESSAGE_VERSION,
      bundle,
      fromPeerId: this.peer?.id || this.selfId,
      targetPeerId,
      timestamp: Date.now(),
    };
    if (targetPeerId && this.connections.has(targetPeerId)) {
      this.send(this.connections.get(targetPeerId), msg);
      return true;
    }
    if (this.role === "host") {
      this.broadcast(msg);
      return true;
    } else {
      const host = this.connections.get(this.hostId);
      return this.send(host, msg);
    }
  }

  sendTimerSync({ mode = "focus", remaining = 1500, isRunning = false, cycleRound = 1 } = {}) {
    const validModes = ["focus", "shortBreak", "longBreak"];
    const msg = {
      type: "timer-sync",
      version: MESSAGE_VERSION,
      mode: validModes.includes(mode) ? mode : "focus",
      remaining: Math.max(0, Math.floor(Number(remaining) || 0)),
      isRunning: Boolean(isRunning),
      cycleRound: Math.max(1, Math.min(4, Math.floor(Number(cycleRound) || 1))),
      timestamp: Date.now(),
    };
    if (this.role === "host") {
      this.broadcast(msg);
    }
    return msg;
  }

  sendSoundscapeSync({
    name = "房主音景",
    tracks = {},
    pans = {},
    coordinates = null,
    distanceDamping = null,
    eq = null,
    reverb = null,
  } = {}) {
    const msg = {
      type: "soundscape-sync",
      version: MESSAGE_VERSION,
      by: String(this.selfId || "房主").slice(0, 18),
      name: String(name || "房主音景").slice(0, 30),
      tracks: typeof tracks === "object" && tracks !== null ? tracks : {},
      pans: typeof pans === "object" && pans !== null ? pans : {},
      coordinates: coordinates && typeof coordinates === "object" ? coordinates : null,
      distanceDamping: typeof distanceDamping === "boolean" ? distanceDamping : null,
      eq: eq && typeof eq === "object" ? eq : null,
      reverb: reverb && typeof reverb === "object" ? reverb : null,
      timestamp: Date.now(),
    };
    if (this.role === "host") {
      this.broadcast(msg);
    } else {
      const host = this.connections.get(this.hostId);
      if (host) this.send(host, msg);
    }
    return msg;
  }

  sendBookmarkGift(bookmarkPayload) {
    const msg = {
      type: "bookmark-gift",
      version: MESSAGE_VERSION,
      bookmark: {
        plantKey: String(bookmarkPayload?.plantKey || "rose").slice(0, 24),
        harvestCount: Math.max(1, Number(bookmarkPayload?.harvestCount) || 1),
        senderNickname: String(bookmarkPayload?.senderNickname || "書伴").slice(0, 24),
        personalInscription: String(bookmarkPayload?.personalInscription || "").slice(0, 80),
        theme: String(bookmarkPayload?.theme || "forest").slice(0, 20),
        timestamp: Date.now(),
      },
    };
    if (this.role === "host") {
      this.broadcast(msg);
    } else {
      const host = this.connections.get(this.hostId);
      if (host) this.send(host, msg);
    }
    return msg;
  }

  sendBookmarkGratitude(gratitudePayload) {
    const msg = {
      type: "bookmark-gratitude",
      version: MESSAGE_VERSION,
      gratitude: {
        giftId: String(gratitudePayload?.giftId || "").slice(0, 64),
        plantKey: String(gratitudePayload?.plantKey || "rose").slice(0, 24),
        senderNickname: String(gratitudePayload?.senderNickname || "書伴").slice(0, 24),
        replyMessage: String(gratitudePayload?.replyMessage || "願我們共同在心流中綻放！").slice(0, 80),
        timestamp: Date.now(),
      },
    };
    if (this.role === "host") {
      this.broadcast(msg);
    } else {
      const host = this.connections.get(this.hostId);
      if (host) this.send(host, msg);
    }
    return msg;
  }

  sendWeatherSync({ mode = "clear", nickname = "房主" } = {}) {
    const sanitizedMode = VALID_WEATHER_MODES.includes(mode) ? mode : "clear";
    const msg = {
      type: "weather-sync",
      version: MESSAGE_VERSION,
      by: String(nickname || this.selfId || "夥伴").slice(0, 18),
      mode: sanitizedMode,
      timestamp: Date.now(),
    };
    if (this.role === "host") {
      this.broadcast(msg);
    } else {
      const host = this.connections.get(this.hostId);
      if (host) this.send(host, msg);
    }
    return msg;
  }

  broadcast(message, exceptPeer = "") {
    this.connections.forEach((connection, peerId) => {
      if (peerId !== exceptPeer) this.send(connection, message);
    });
  }

  broadcastPresence() {
    const count = this.connections.size + 1;
    this.emitPresence(count);
    this.broadcast({ type: "presence", version: MESSAGE_VERSION, count });
  }

  getFocusingPeerCount() {
    let count = 0;
    for (const s of this.peerStatuses.values()) {
      if (s && s.status === "focusing") count++;
    }
    return count;
  }

  getFocusingPeers() {
    const list = [];
    for (const s of this.peerStatuses.values()) {
      if (s && s.status === "focusing") list.push(s);
    }
    return list;
  }

  send(connection, message) {
    if (!connection?.open) return false;
    try {
      connection.send(message);
      return true;
    } catch {
      return false;
    }
  }

  removeConnection(connection) {
    if (this.connections.has(connection?.peer) && this.connections.get(connection.peer) !== connection) return;
    const peerId = connection?.peer;
    if (peerId) {
      this.connections.delete(peerId);
      this.rateWindows.delete(peerId);
      this.peerStatuses.delete(peerId);
    }
    if (this.role === "host") {
      this.broadcastPresence();
      this.emitStatus(
        "online",
        this.connections.size ? `${this.connections.size + 1} 人正在伴讀` : "房間已開啟，等待夥伴加入",
      );
    } else {
      this.emitPresence(1);
      this.emitStatus("offline", "與房主的連線已中斷，Tip 將在重連後送出");
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = window.setTimeout(() => this.connectToHost(), 1_500);
    }
  }

  handlePeerError(error) {
    const message =
      error?.type === "peer-unavailable"
        ? "找不到這間房，請向房主取得新的邀請連結"
        : "P2P 暫時無法連線，待送 Tip 會在重連後補送";
    this.emitStatus("offline", message);
    this.dispatchEvent(new CustomEvent("network-error", { detail: message }));
  }

  emitStatus(state, message) {
    this.dispatchEvent(new CustomEvent("status", { detail: { state, message } }));
  }

  emitPresence(count) {
    this.dispatchEvent(new CustomEvent("presence", { detail: count }));
  }

  getRoomInfo() {
    const invite = new URL(location.href);
    invite.search = "";
    invite.hash = "";
    invite.searchParams.set("host", this.hostId);
    invite.hash = new URLSearchParams({ token: this.roomToken }).toString();
    return {
      role: this.role,
      selfId: this.selfId,
      hostId: this.hostId,
      roomToken: this.roomToken,
      invite: invite.toString(),
    };
  }

  destroy() {
    this.destroyed = true;
    window.clearInterval(this.retryTimer);
    window.clearTimeout(this.reconnectTimer);
    this.connections.forEach((connection) => connection.close());
    this.connections.clear();
    this.peer?.destroy();
  }
}

export const p2pInternals = {
  isTip,
  publicTip,
  isTimerSync,
  isCelebration,
  isReaction,
  isMigrationData,
  isSoundscapeSync,
  sanitizeSoundscapeSync,
  isWeatherSync,
  isInteraction,
  isPeerStatus,
  isBookmarkGift,
  isBookmarkGratitude,
  safeHostId,
  safeRoomToken,
  roomParams,
  validIceServers,
  VALID_WEATHER_MODES,
  CELEBRATION_KINDS,
  REACTION_EMOJIS,
  INTERACTION_ACTIONS,
  VALID_SOUND_TRACKS,
  VALID_REVERB_PRESETS,
};
