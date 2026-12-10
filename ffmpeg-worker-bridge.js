/*
 * MONO Studio — same-origin FFmpeg worker entry.
 * Keep this file in the same folder as index.html.
 * The local worker wrapper imports the version-pinned FFmpeg worker module.
 */
const workerModules = [
  "https://cdn.jsdelivr.net/npm/@ffmpeg/ffmpeg@0.12.15/dist/esm/worker.js",
  "https://unpkg.com/@ffmpeg/ffmpeg@0.12.15/dist/esm/worker.js"
];
let importError;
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
  const detail = importError && (importError.message || importError.name) || String(importError);
  throw new Error(`Could not load the FFmpeg worker module from either CDN. ${detail}`);
}
