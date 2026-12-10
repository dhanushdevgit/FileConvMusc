/*
 * MONO Studio — same-origin FFmpeg worker entry.
 * Keep this file in the same folder as index.html.
 * Buffers incoming messages until the remote FFmpeg worker module finishes
 * loading and registers its message handler, then replays them in order.
 */
const queuedMessages = [];
let bridgeReady = false;
let bridgeLoadError = null;

function bufferMessageListener(event) {
  if (bridgeReady) return;
  if (bridgeLoadError) {
    const msgId = event && event.data && event.data.id;
    if (msgId !== undefined) {
      self.postMessage({ id: msgId, type: "ERROR", data: bridgeLoadError });
    }
    return;
  }
  queuedMessages.push(event);
}

self.addEventListener("message", bufferMessageListener);

const defaultCDNs = [
  "https://cdn.jsdelivr.net/npm",
  "https://unpkg.com"
];

let preferredCDN = "";
try {
  preferredCDN = new URL(import.meta.url).searchParams.get("cdn") || "";
} catch {
  preferredCDN = "";
}

const orderedCDNs =
  preferredCDN && defaultCDNs.includes(preferredCDN)
    ? [preferredCDN, ...defaultCDNs.filter((cdn) => cdn !== preferredCDN)]
    : defaultCDNs;

const workerModules = orderedCDNs.map(
  (cdn) => `${cdn}/@ffmpeg/ffmpeg@0.12.15/dist/esm/worker.js`
);

let importError = null;
for (const moduleURL of workerModules) {
  try {
    await import(moduleURL);
    importError = null;
    break;
  } catch (error) {
    importError = error;
    console.warn("[MONO] FFmpeg worker module failed from", moduleURL, error);
  }
}

if (importError) {
  const detail =
    (importError && (importError.message || importError.name)) ||
    String(importError || "Unknown worker import error");
  bridgeLoadError = `Could not load the FFmpeg worker module from either CDN. ${detail}`;

  const failed = queuedMessages.splice(0, queuedMessages.length);
  for (const event of failed) {
    const msgId = event && event.data && event.data.id;
    if (msgId !== undefined) {
      self.postMessage({ id: msgId, type: "ERROR", data: bridgeLoadError });
    }
  }
  self.postMessage({ type: "MONO_WORKER_ERROR", error: bridgeLoadError });
  throw new Error(bridgeLoadError);
}

bridgeReady = true;
self.removeEventListener("message", bufferMessageListener);

const pending = queuedMessages.splice(0, queuedMessages.length);
for (const event of pending) {
  const init = { data: event.data };
  if (event.ports && event.ports.length) {
    init.ports = Array.from(event.ports);
  }
  self.dispatchEvent(new MessageEvent("message", init));
}
