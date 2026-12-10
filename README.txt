MONO STUDIO — GitHub Pages deployment

CONTENTS
- index.html: patched MONO Studio app
- ffmpeg-worker-bridge.js: same-origin module-worker entry used by FFmpeg.wasm

DEPLOY
1. In your GitHub Pages repository, replace the existing index.html with this index.html.
2. Upload ffmpeg-worker-bridge.js into the SAME folder as index.html. Keep its filename unchanged.
3. Commit and push both files. Wait for GitHub Pages to publish the commit, then reload the site.
4. Test Audio Studio with a short media file first.

IMPORTANT
- Both files must be at the same published path. Do not upload only index.html.
- The FFmpeg ESM core and WebAssembly binary are still downloaded from jsDelivr, with unpkg as a fallback. A first-use internet connection is required.
- The media itself is processed in the browser and is not uploaded to a MONO server.
- The FFmpeg core package is GPL-2.0-or-later; review its license before redistributing the engine.

TEST STATUS
The inline application JavaScript and worker bridge passed Node.js syntax checks. This package has NOT been run in a real Chrome browser in this environment, so conversion still needs an on-device test after deployment.
