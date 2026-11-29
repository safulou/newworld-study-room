/**
 * Thin ESM wrapper around qrcode-generator@1.4.4 (MIT, Kazuhiko Arase).
 * Uses standard WHATWG UTF-8 Byte mode with Error Correction Level M and renders crisp Retina Canvas output.
 */
import qrcode from "qrcode-generator";

const qrcodeFactory = typeof qrcode === "function" ? qrcode : qrcode?.default;

if (typeof qrcodeFactory !== "function") {
  throw new Error("qrcode-generator library failed to load");
}

const utf8Encoder = new TextEncoder();
qrcodeFactory.stringToBytes = (s) => Array.from(utf8Encoder.encode(s));

// ISO/IEC 18004 Version 40 Error Correction Level M maximum Byte-mode capacity
const MAX_BYTE_CAPACITY_LEVEL_M = 2331;

/**
 * Generate a 2D QR code matrix for text using UTF-8 Byte mode and EC Level M.
 * @param {string} text - Non-empty content to encode
 * @returns {{ matrix: Uint8Array[], size: number, version: number }}
 */
export function generateQRMatrix(text) {
  if (typeof text !== "string" || text.length === 0) {
    throw new Error("QR code text must be a non-empty string");
  }

  const byteLength = utf8Encoder.encode(text).length;
  if (byteLength > MAX_BYTE_CAPACITY_LEVEL_M) {
    throw new Error(
      `Data too large for QR Code Level M (max ${MAX_BYTE_CAPACITY_LEVEL_M} bytes, received ${byteLength} bytes)`,
    );
  }

  let qr;
  try {
    qr = qrcodeFactory(0, "M");
    qr.addData(text, "Byte");
    qr.make();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Data too large or invalid for QR Code Level M: ${message}`, { cause: err });
  }

  const size = qr.getModuleCount();
  const version = (size - 17) / 4;
  const matrix = Array.from({ length: size }, (_, r) => {
    const row = new Uint8Array(size);
    for (let c = 0; c < size; c++) {
      row[c] = qr.isDark(r, c) ? 1 : 0;
    }
    return row;
  });

  return { matrix, size, version };
}

/**
 * Render QR Code directly to an HTML5 Canvas element with Retina sharpness.
 * @param {HTMLCanvasElement} canvas
 * @param {string} text
 * @param {Object} [options]
 * @param {number} [options.size=240] - Logical display size in px
 * @param {number} [options.scale=2] - Device pixel ratio scale
 * @param {number} [options.margin=4] - Quiet zone margin in modules
 * @param {string} [options.darkColor='#0f172a'] - Foreground module color
 * @param {string} [options.lightColor='#ffffff'] - Background color
 * @returns {{ success: boolean, version?: number, size?: number, matrix?: Uint8Array[], error?: string }}
 */
export function renderQrToCanvas(canvas, text, options = {}) {
  if (!canvas) {
    return { success: false, error: "Canvas element not provided" };
  }

  const {
    size = 240,
    scale = typeof window !== "undefined" && window.devicePixelRatio ? Math.max(2, window.devicePixelRatio) : 2,
    margin = 4,
    darkColor = "#0f172a",
    lightColor = "#ffffff",
  } = options;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return { success: false, error: "Canvas 2D context not available" };
  }

  try {
    const qr = generateQRMatrix(text);
    const totalModules = qr.size + margin * 2;
    const pixelTarget = size * scale;
    const moduleSize = Math.max(2, Math.floor(pixelTarget / totalModules));
    const actualCanvasSize = moduleSize * totalModules;

    canvas.width = actualCanvasSize;
    canvas.height = actualCanvasSize;
    canvas.style.width = `${actualCanvasSize / scale}px`;
    canvas.style.height = `${actualCanvasSize / scale}px`;

    ctx.fillStyle = lightColor;
    ctx.fillRect(0, 0, actualCanvasSize, actualCanvasSize);

    ctx.fillStyle = darkColor;
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.matrix[r][c]) {
          const x = (c + margin) * moduleSize;
          const y = (r + margin) * moduleSize;
          ctx.fillRect(x, y, moduleSize, moduleSize);
        }
      }
    }

    return { success: true, version: qr.version, size: qr.size, matrix: qr.matrix };
  } catch (err) {
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}

/**
 * Export canvas to PNG Blob.
 * @param {HTMLCanvasElement} canvas
 * @returns {Promise<Blob|null>}
 */
export function exportQrBlob(canvas) {
  return new Promise((resolve) => {
    if (!canvas || typeof canvas.toBlob !== "function") {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob), "image/png");
  });
}

/**
 * Copy QR Code canvas image directly to clipboard.
 * @param {HTMLCanvasElement} canvas
 * @returns {Promise<boolean>}
 */
export async function copyQrCanvasToClipboard(canvas) {
  try {
    if (
      typeof navigator === "undefined" ||
      !navigator.clipboard ||
      typeof window === "undefined" ||
      !window.ClipboardItem
    ) {
      return false;
    }
    const blob = await exportQrBlob(canvas);
    if (!blob) return false;
    await navigator.clipboard.write([
      new ClipboardItem({
        "image/png": blob,
      }),
    ]);
    return true;
  } catch {
    return false;
  }
}

/**
 * Trigger download of QR Code canvas as a PNG file.
 * @param {HTMLCanvasElement} canvas
 * @param {string} [filename]
 */
export function downloadQrCanvas(canvas, filename = `study-room-qr-${new Date().toISOString().split("T")[0]}.png`) {
  if (!canvas || typeof canvas.toDataURL !== "function") return;
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
