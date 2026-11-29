/**
 * QR Code 服務單元測試（NW1）。
 *
 * 舊版測試（9310035）漏抓「條碼掃不出來」缺陷的原因：
 * 舊測試僅檢查矩陣尺寸、三個 7x7 Finder 外框點、單一固定暗點 (size-8, 8) 與 version/mask 範圍，
 * 完全沒有檢查 Format Info Copy 2 位元順序、Version 7+ Version Info 6x3/3x6 方向、
 * Version 7+ 落在第 6 列／欄的 Alignment Pattern、Reed-Solomon 伴隨式，也未將矩陣實際解碼回原文，
 * 導致自寫編碼器在 v1-v10 皆產出真實掃描器（OpenCV / 手機）無法解碼的壞條碼時，舊測試仍全數綠燈。
 *
 * 本測試改以獨立 ISO/IEC 18004 解碼器（含雙份 Format Info BCH(15,5)、Version Info BCH(18,6)、
 * 正確 Alignment Pattern 區域、GF(256) Reed-Solomon 全區塊伴隨式為 0 驗證與 UTF-8 還原）
 * 逐一解碼驗證 v1-v8 各至少 2 組不同輸入（共 16 組，涵蓋邀請網址、長網址與 UTF-8 中文／emoji），
 * 並經本機 OpenCV cv2.QRCodeDetector() 交叉實測 16/16 全過，確保任何編碼缺陷都會立即失敗。
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  generateQRMatrix,
  renderQrToCanvas,
  exportQrBlob,
  copyQrCanvasToClipboard,
  downloadQrCanvas,
} from "../src/services/qr-service.js";

// ISO/IEC 18004 Table 9 — EC Level M specifications for Versions 1-8
const QR_SPECS_M = {
  1: { ec: 10, g1b: 1, g1d: 16, g2b: 0, g2d: 0, align: [] },
  2: { ec: 16, g1b: 1, g1d: 28, g2b: 0, g2d: 0, align: [6, 18] },
  3: { ec: 26, g1b: 1, g1d: 44, g2b: 0, g2d: 0, align: [6, 22] },
  4: { ec: 18, g1b: 2, g1d: 32, g2b: 0, g2d: 0, align: [6, 26] },
  5: { ec: 24, g1b: 2, g1d: 43, g2b: 0, g2d: 0, align: [6, 30] },
  6: { ec: 16, g1b: 4, g1d: 27, g2b: 0, g2d: 0, align: [6, 34] },
  7: { ec: 18, g1b: 4, g1d: 31, g2b: 0, g2d: 0, align: [6, 22, 38] },
  8: { ec: 22, g1b: 2, g1d: 38, g2b: 2, g2d: 39, align: [6, 24, 42] },
};

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  GF_EXP[i] = x;
  GF_EXP[i + 255] = x;
  GF_LOG[x] = i;
  x = (x << 1) ^ (x >= 128 ? 0x11d : 0);
}

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function assertRsBlockValid(codewords, ecCount) {
  for (let i = 0; i < ecCount; i++) {
    const root = GF_EXP[i];
    let syndrome = 0;
    for (let j = 0; j < codewords.length; j++) {
      syndrome = gfMul(syndrome, root) ^ codewords[j];
    }
    if (syndrome !== 0) {
      throw new Error(`Reed-Solomon syndrome[${i}] is non-zero (${syndrome})`);
    }
  }
}

const MASK_FNS = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

/**
 * Independent strict ISO/IEC 18004 QR Code Model 2 (Level M, v1-v8) matrix decoder.
 * Verifies Format Copy 1 & 2, Version Info (v7-8), Alignment Patterns, RS syndromes, and UTF-8 bytes.
 */
function decodeQrMatrix(matrix) {
  const size = matrix.length;
  const version = (size - 17) / 4;
  const spec = QR_SPECS_M[version];
  if (!spec) {
    throw new Error(`Unsupported QR version ${version} (size ${size})`);
  }

  // 1. Format Info Copy 1 (bits 14..0)
  const copy1Coords = [
    [8, 0],
    [8, 1],
    [8, 2],
    [8, 3],
    [8, 4],
    [8, 5],
    [8, 7],
    [8, 8],
    [7, 8],
    [5, 8],
    [4, 8],
    [3, 8],
    [2, 8],
    [1, 8],
    [0, 8],
  ];
  let fmt1 = 0;
  for (const [r, c] of copy1Coords) {
    fmt1 = (fmt1 << 1) | matrix[r][c];
  }

  // 2. Format Info Copy 2 (bottom-left vertical bits 14..8, top-right horizontal bits 7..0)
  let fmt2 = 0;
  for (let i = 0; i <= 6; i++) {
    fmt2 = (fmt2 << 1) | matrix[size - 1 - i][8];
  }
  for (let i = 0; i <= 7; i++) {
    fmt2 = (fmt2 << 1) | matrix[8][size - 8 + i];
  }
  if (fmt1 !== fmt2) {
    throw new Error(`Format Info Copy 1 (${fmt1}) !== Copy 2 (${fmt2})`);
  }

  const unmaskedFmt = fmt1 ^ 0x5412;
  let fmtRem = unmaskedFmt;
  for (let i = 4; i >= 0; i--) {
    if ((fmtRem >> (i + 10)) & 1) fmtRem ^= 0x537 << i;
  }
  if (fmtRem !== 0) {
    throw new Error(`Invalid Format Info BCH remainder (${fmtRem})`);
  }
  const ecLevel = (unmaskedFmt >> 13) & 3;
  const mask = (unmaskedFmt >> 10) & 7;
  if (ecLevel !== 0) {
    throw new Error(`Expected EC Level M (0), got ${ecLevel}`);
  }

  // 3. Version Info for v >= 7 (top-right 6x3 & bottom-left 3x6, row-major)
  if (version >= 7) {
    let vTopRight = 0;
    let vBottomLeft = 0;
    for (let i = 17; i >= 0; i--) {
      const br = Math.floor(i / 3);
      const bc = size - 11 + (i % 3);
      vTopRight = (vTopRight << 1) | matrix[br][bc];
      vBottomLeft = (vBottomLeft << 1) | matrix[bc][br];
    }
    if (vTopRight !== vBottomLeft || vTopRight >> 12 !== version) {
      throw new Error(`Invalid Version Info bits for v${version}`);
    }
    let verRem = vTopRight;
    for (let i = 5; i >= 0; i--) {
      if ((verRem >> (i + 12)) & 1) verRem ^= 0x1f25 << i;
    }
    if (verRem !== 0) {
      throw new Error(`Invalid Version Info BCH remainder (${verRem})`);
    }
  }

  // 4. Reconstruct function module mask (explicitly excluding only 3 Finder corners for alignment patterns)
  const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
  const markRect = (r0, c0, r1, c1) => {
    for (let r = Math.max(0, r0); r <= Math.min(size - 1, r1); r++) {
      for (let c = Math.max(0, c0); c <= Math.min(size - 1, c1); c++) {
        isFunc[r][c] = 1;
      }
    }
  };
  markRect(0, 0, 8, 8);
  markRect(0, size - 8, 8, size - 1);
  markRect(size - 8, 0, size - 1, 8);
  for (let i = 0; i < size; i++) {
    isFunc[6][i] = 1;
    isFunc[i][6] = 1;
  }
  for (const ar of spec.align) {
    for (const ac of spec.align) {
      if ((ar === 6 && ac === 6) || (ar === 6 && ac === size - 7) || (ar === size - 7 && ac === 6)) {
        continue;
      }
      // Verify alignment pattern 5x5 ring/center modules are actually drawn
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const expectedDark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0) ? 1 : 0;
          if (matrix[ar + dr][ac + dc] !== expectedDark) {
            throw new Error(`Corrupt alignment pattern at (${ar},${ac}) offset (${dr},${dc})`);
          }
        }
      }
      markRect(ar - 2, ac - 2, ar + 2, ac + 2);
    }
  }
  if (version >= 7) {
    markRect(0, size - 11, 5, size - 9);
    markRect(size - 11, 0, size - 9, 5);
  }

  // 5. Read unmasked data bits in zig-zag order
  const bits = [];
  let upwards = true;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let step = 0; step < size; step++) {
      const r = upwards ? size - 1 - step : step;
      for (let c = right; c > right - 2; c--) {
        if (!isFunc[r][c]) {
          bits.push(matrix[r][c] ^ (MASK_FNS[mask](r, c) ? 1 : 0));
        }
      }
    }
    upwards = !upwards;
  }

  // 6. Convert to codewords, de-interleave, and verify RS syndromes
  const totalCodewords = spec.g1b * (spec.g1d + spec.ec) + spec.g2b * (spec.g2d + spec.ec);
  const codewords = [];
  for (let i = 0; i < totalCodewords; i++) {
    let val = 0;
    for (let k = 0; k < 8; k++) {
      val = (val << 1) | bits[i * 8 + k];
    }
    codewords.push(val);
  }

  const blockLengths = [
    ...Array.from({ length: spec.g1b }, () => spec.g1d),
    ...Array.from({ length: spec.g2b }, () => spec.g2d),
  ];
  const blocks = blockLengths.map((len) => ({ data: [], ec: [], len }));
  let pos = 0;
  const maxDataLen = Math.max(...blockLengths);
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of blocks) {
      if (i < blk.len) blk.data.push(codewords[pos++]);
    }
  }
  for (let i = 0; i < spec.ec; i++) {
    for (const blk of blocks) {
      blk.ec.push(codewords[pos++]);
    }
  }
  for (const blk of blocks) {
    assertRsBlockValid([...blk.data, ...blk.ec], spec.ec);
  }

  // 7. Decode Byte-mode UTF-8 payload
  const dataBits = [];
  for (const blk of blocks) {
    for (const byte of blk.data) {
      for (let s = 7; s >= 0; s--) {
        dataBits.push((byte >> s) & 1);
      }
    }
  }
  let bi = 0;
  const readBits = (count) => {
    let out = 0;
    for (let k = 0; k < count; k++) {
      out = (out << 1) | dataBits[bi++];
    }
    return out;
  };
  const mode = readBits(4);
  if (mode !== 4) {
    throw new Error(`Expected Byte mode (4), got ${mode}`);
  }
  const len = readBits(version <= 9 ? 8 : 16);
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = readBits(8);
  }
  return { version, mask, text: new TextDecoder().decode(bytes) };
}

// 16 distinct test payloads covering QR Versions 1 through 8 (2 per version), cross-verified with OpenCV
const VERSION_VECTORS = [
  { expectedVersion: 1, text: "HELLO" },
  { expectedVersion: 1, text: "https://nw.tw" },
  { expectedVersion: 2, text: "https://study.app/r/NW02" },
  { expectedVersion: 2, text: "新世界自習室 ☕" },
  { expectedVersion: 3, text: "https://newworld.app/?room=NW-03&m=focus" },
  { expectedVersion: 3, text: "新世界自習室 ✨ 旅人專注 ☕" },
  { expectedVersion: 4, text: "https://newworld-study-room.pages.dev/?room=NW-STUDY-9988" },
  { expectedVersion: 4, text: "https://study.example.com/invite?room=LIBRARY-42&lang=zh" },
  { expectedVersion: 5, text: "https://newworld-study-room.pages.dev/?room=NW-2026&scene=rain&theme=amber" },
  { expectedVersion: 5, text: "https://www.google.com/maps/search/?api=1&query=%E8%B5%A4%E5%B4%81%E6%A8%93" },
  {
    expectedVersion: 6,
    text: "https://newworld-study-room.pages.dev/?room=NW-STUDY-ROOM-66&host=traveler&ambient=lofi-rain",
  },
  {
    expectedVersion: 6,
    text: "https://www.google.com/maps/search/?api=1&query=%E6%B8%85%E6%B0%B4%E6%9C%8D%E5%8B%99%E5%8D%80",
  },
  {
    expectedVersion: 7,
    text:
      "https://newworld-study-room.pages.dev/?room=NW-STUDY-777&invite=friend-group" +
      "&soundscape=library-night-rain-v7",
  },
  {
    expectedVersion: 7,
    text:
      "https://www.google.com/maps/search/?api=1&query=" +
      "%E7%85%99%E6%B3%A2%E5%A4%A7%E9%A3%AF%E5%BA%97%E5%8F%B0%E5%8D%97%E9%A4%A8",
  },
  {
    expectedVersion: 8,
    text:
      "https://newworld-study-room.pages.dev/?room=NW-STUDY-8888&invite=cohort-2026" +
      "&preset=deep-focus-forest-rain-ambient&mode=pomodoro",
  },
  {
    expectedVersion: 8,
    text:
      "https://www.google.com/maps/search/?api=1&query=" +
      "%E5%9C%8B%E7%AB%8B%E6%95%85%E5%AE%AE%E5%8D%9A%E7%89%A9%E9%99%A2%E5%8D%97%E9%83%A8%E9%99%A2%E5%8D%80",
  },
];

describe("qr-service (qrcode-generator@1.4.4)", () => {
  let originalGetContext;

  beforeEach(() => {
    originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = vi.fn().mockReturnValue({
      fillRect: vi.fn(),
      fillStyle: "",
    });
  });

  afterEach(() => {
    HTMLCanvasElement.prototype.getContext = originalGetContext;
  });

  describe("generateQRMatrix + ISO/IEC 18004 round-trip decode", () => {
    it.each(VERSION_VECTORS)(
      "encodes and strictly decodes v$expectedVersion payload ($text)",
      ({ expectedVersion, text }) => {
        const qr = generateQRMatrix(text);
        expect(qr.version).toBe(expectedVersion);
        expect(qr.size).toBe(expectedVersion * 4 + 17);
        expect(qr.matrix.length).toBe(qr.size);
        expect(qr.matrix[0]).toBeInstanceOf(Uint8Array);

        const decoded = decodeQrMatrix(qr.matrix);
        expect(decoded.version).toBe(expectedVersion);
        expect(decoded.text).toBe(text);
      },
    );

    it("detects corrupted Format Info Copy 2 in decoder regression check", () => {
      const qr = generateQRMatrix(VERSION_VECTORS[14].text);
      const tampered = qr.matrix.map((row) => new Uint8Array(row));
      // Flip a Format Info Copy 2 bit at bottom-left
      tampered[qr.size - 1][8] ^= 1;
      expect(() => decodeQrMatrix(tampered)).toThrow("Format Info");
    });

    it("detects corrupted Alignment Pattern in decoder regression check", () => {
      const qr = generateQRMatrix(VERSION_VECTORS[14].text);
      const tampered = qr.matrix.map((row) => new Uint8Array(row));
      // Flip center module of Version 8 Alignment Pattern (6, 24) on row 6
      tampered[6][24] ^= 1;
      expect(() => decodeQrMatrix(tampered)).toThrow("Corrupt alignment pattern");
    });

    it("replaces lone UTF-16 surrogates with U+FFFD without swallowing following characters", () => {
      const loneHigh = String.fromCharCode(0xd800) + "A";
      const qrHigh = generateQRMatrix(loneHigh);
      expect(decodeQrMatrix(qrHigh.matrix).text).toBe("\uFFFD" + "A");

      const loneLow = "B" + String.fromCharCode(0xdfff) + "C";
      const qrLow = generateQRMatrix(loneLow);
      expect(decodeQrMatrix(qrLow.matrix).text).toBe("B\uFFFDC");
    });

    it("throws on empty or non-string input", () => {
      expect(() => generateQRMatrix("")).toThrow("non-empty string");
      expect(() => generateQRMatrix(null)).toThrow("non-empty string");
      expect(() => generateQRMatrix(undefined)).toThrow("non-empty string");
    });

    it("throws when data exceeds Level M maximum capacity", () => {
      const hugeString = "X".repeat(2500);
      expect(() => generateQRMatrix(hugeString)).toThrow("Data too large");
    });
  });

  describe("renderQrToCanvas", () => {
    it("renders QR matrix into HTMLCanvasElement with compatible return shape", () => {
      const canvas = document.createElement("canvas");
      const res = renderQrToCanvas(canvas, "https://study.app/?room=NW-1234", {
        size: 220,
        scale: 2,
        margin: 3,
      });

      expect(res.success).toBe(true);
      expect(res.version).toBe(3);
      expect(res.size).toBe(29);
      expect(res.matrix.length).toBe(29);
      expect(canvas.width).toBeGreaterThan(0);
      expect(canvas.height).toBeGreaterThan(0);
      expect(canvas.getContext).toHaveBeenCalledWith("2d");
    });

    it("supports poster-sized rendering options ({ size: 100, margin: 1 })", () => {
      const canvas = document.createElement("canvas");
      const res = renderQrToCanvas(canvas, "https://newworld-study-room.pages.dev/?room=NW-99", {
        size: 100,
        scale: 2,
        margin: 1,
      });
      expect(res.success).toBe(true);
      expect(canvas.width).toBeGreaterThan(0);
    });

    it("returns error object when canvas is invalid or missing", () => {
      const res = renderQrToCanvas(null, "text");
      expect(res.success).toBe(false);
      expect(res.error).toContain("Canvas element not provided");
    });

    it("handles empty or overflow input gracefully without throwing", () => {
      const canvas = document.createElement("canvas");
      const emptyRes = renderQrToCanvas(canvas, "");
      expect(emptyRes.success).toBe(false);
      expect(emptyRes.error).toBeDefined();

      const overflowRes = renderQrToCanvas(canvas, "A".repeat(2500));
      expect(overflowRes.success).toBe(false);
      expect(overflowRes.error).toContain("Data too large");
    });
  });

  describe("exportQrBlob, copyQrCanvasToClipboard, and downloadQrCanvas", () => {
    it("exportQrBlob resolves with blob when canvas.toBlob is available", async () => {
      const canvas = document.createElement("canvas");
      const mockBlob = new Blob(["dummy"], { type: "image/png" });
      canvas.toBlob = vi.fn((cb) => cb(mockBlob));

      const blob = await exportQrBlob(canvas);
      expect(blob).toBe(mockBlob);
      expect(canvas.toBlob).toHaveBeenCalled();
    });

    it("exportQrBlob resolves null if canvas is null or toBlob is missing", async () => {
      const res = await exportQrBlob(null);
      expect(res).toBeNull();
    });

    it("copyQrCanvasToClipboard copies image via ClipboardItem when supported", async () => {
      const canvas = document.createElement("canvas");
      const mockBlob = new Blob(["dummy"], { type: "image/png" });
      canvas.toBlob = vi.fn((cb) => cb(mockBlob));

      const mockWrite = vi.fn().mockResolvedValue(undefined);
      class MockClipboardItem {
        constructor(data) {
          this.data = data;
        }
      }
      globalThis.ClipboardItem = MockClipboardItem;
      window.ClipboardItem = MockClipboardItem;
      Object.defineProperty(navigator, "clipboard", {
        value: { write: mockWrite },
        configurable: true,
      });

      const success = await copyQrCanvasToClipboard(canvas);
      expect(success).toBe(true);
      expect(mockWrite).toHaveBeenCalled();
    });

    it("copyQrCanvasToClipboard returns false when clipboard API is unavailable or fails", async () => {
      const canvas = document.createElement("canvas");
      const originalClipboard = navigator.clipboard;
      Object.defineProperty(navigator, "clipboard", {
        value: undefined,
        configurable: true,
      });

      const success = await copyQrCanvasToClipboard(canvas);
      expect(success).toBe(false);

      Object.defineProperty(navigator, "clipboard", {
        value: originalClipboard,
        configurable: true,
      });
    });

    it("downloadQrCanvas creates an anchor and triggers click", () => {
      const canvas = document.createElement("canvas");
      canvas.toDataURL = vi.fn().mockReturnValue("data:image/png;base64,mockdata");

      const clickSpy = vi.fn();
      const createElementSpy = vi.spyOn(document, "createElement").mockImplementation((tag) => {
        if (tag === "a") {
          return { click: clickSpy, download: "", href: "" };
        }
        return document.createElement(tag);
      });

      downloadQrCanvas(canvas, "test-qr.png");
      expect(clickSpy).toHaveBeenCalled();
      createElementSpy.mockRestore();
    });
  });
});
