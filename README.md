# ASCII Animals New Tab

A zero-dependency **Chrome Extension (Manifest V3)** that replaces your blank New Tab page with a living, interactive ASCII-character ecosystem rendered on an HTML5 Canvas.

### [Download Extension v1.0 (.zip)](https://github.com/Aryan2739/ascii-animals-newtab/releases/download/v1.0/ascii-animals-newtab-v1.0.zip)
<sub>Contains only `manifest.json`, `newtab.html`, and `script.js` · [View Release Notes](https://github.com/Aryan2739/ascii-animals-newtab/releases/tag/v1.0)</sub>

[![ASCII Animals New Tab Demo](./demo.gif)](./demo.mp4)

<sub>Click the preview above for the full 1080p video with sound ([`demo.mp4`](./demo.mp4)).</sub>

## Features

- **Three Interactive Modes** via the floating frosted-glass control bar:
  - **Butterfly** (`#38bdf8`) — 14 creatures built from a `15×13` sprite map with flapping wing projection and fading cyan particle trails.
  - **Koi** (`#ff4d2d`) — 12 calico and orange koi swimming with 14-segment sinusoidal undulation and pectoral fins.
  - **Jellyfish** (`#c084fc`) — 10 bioluminescent jellyfish with pulsing translucent bells and 5 undulating tentacles.
- **Click Anywhere to Scatter** — Clicking anywhere on the canvas triggers a radial burst away from your cursor.
- **Time-Aware Greeting & Frosted Search** — Dynamic greeting (`Still up?` / `Good morning` / `Good afternoon` / `Good evening`) paired with a frosted-glass Google search box (`Ask anything...`).
- **Lightweight & Vanilla** — Just 3 core files (`manifest.json`, `newtab.html`, `script.js`) with zero external dependencies or network permissions.

## Install in Chrome / Edge / Brave

1. Download `ascii-animals-newtab-v1.0.zip` from [Releases](../../releases) and unzip it (or `git clone` this repository).
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the unzipped folder.
5. Open a new tab (`Ctrl+T` / `Cmd+T`).

## Files

- `manifest.json` — Manifest V3 configuration overriding `chrome_url_overrides.newtab`
- `newtab.html` — Layout, frosted-glass controls, greeting, and search UI
- `script.js` — `12px` grid ASCII renderer (`.:+*#@`), creature physics, and click-to-scatter behavior
