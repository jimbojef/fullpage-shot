// fullpage-shot: click the toolbar button (or Alt+Shift+S) to save the open page
// from top to bottom as one PNG in Downloads\Screenshots.
const TILE = 8000;      // output px per capture (Chromium limit is ~16384)
const PART_MAX = 30000; // output px per file (canvas limit is ~32767)

const dbg = (tabId, method, params) => chrome.debugger.sendCommand({ tabId }, method, params);

function badge(tabId, text, color) {
  chrome.action.setBadgeBackgroundColor({ tabId, color });
  chrome.action.setBadgeText({ tabId, text });
  if (text !== "...") setTimeout(() => chrome.action.setBadgeText({ tabId, text: "" }), 4000);
}

async function ensureOffscreen() {
  if (await chrome.offscreen.hasDocument()) return;
  await chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["BLOBS"],
    justification: "Stitch screenshot tiles into one PNG",
  });
}

// Scroll through the page once so lazy-loaded content appears, then back to top.
function scrollThrough() {
  return new Promise((resolve) => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      let y = 0;
      while (y < document.documentElement.scrollHeight && y < 200000) {
        window.scrollTo(0, y);
        y += Math.max(300, window.innerHeight * 0.8);
        await sleep(200);
      }
      window.scrollTo(0, 0);
      await sleep(400);
      resolve();
    })();
  });
}

function fileName(url, part, parts) {
  let host = "page";
  try { host = new URL(url).hostname.replace(/^www\./, "") || "page"; } catch {}
  host = host.replace(/[^A-Za-z0-9.-]/g, "_");
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  return `Screenshots/${host}_${stamp}${parts > 1 ? `_part${part}` : ""}.png`;
}

async function capture(tab) {
  const tabId = tab.id;
  if (!/^(https?|file):/.test(tab.url || "")) {
    badge(tabId, "N/A", "#b00020");
    return;
  }
  badge(tabId, "...", "#666666");
  let attached = false;
  try {
    await chrome.scripting.executeScript({ target: { tabId }, func: scrollThrough });
    await chrome.debugger.attach({ tabId }, "1.3");
    attached = true;
    const m = await dbg(tabId, "Page.getLayoutMetrics");
    const cs = m.cssContentSize || m.contentSize;
    const width = Math.ceil(cs.width);
    const height = Math.ceil(cs.height);
    const ev = await dbg(tabId, "Runtime.evaluate", { expression: "window.devicePixelRatio", returnByValue: true });
    const dpr = ev.result.value || 1;
    const tileCss = Math.max(1, Math.floor(TILE / dpr));
    const partCss = Math.max(tileCss, Math.floor(PART_MAX / dpr));
    const parts = Math.ceil(height / partCss);
    await ensureOffscreen();

    for (let part = 0; part < parts; part++) {
      const start = part * partCss;
      const end = Math.min(height, start + partCss);
      const tiles = [];
      for (let y = start; y < end; y += tileCss) {
        const h = Math.min(tileCss, end - y);
        const r = await dbg(tabId, "Page.captureScreenshot", {
          format: "png",
          captureBeyondViewport: true,
          clip: { x: 0, y, width, height: h, scale: dpr },
        });
        tiles.push({ b64: r.data, h: Math.round(h * dpr) });
      }
      const res = await chrome.runtime.sendMessage({
        target: "offscreen", type: "stitch", tiles, width: Math.round(width * dpr),
      });
      if (!res || res.error) throw new Error(res && res.error || "stitch failed");
      await chrome.downloads.download({ url: res.url, filename: fileName(tab.url, part + 1, parts), saveAs: false });
      setTimeout(() => chrome.runtime.sendMessage({ target: "offscreen", type: "revoke", url: res.url }), 60000);
    }
    badge(tabId, "OK", "#2e7d32");
  } catch (e) {
    console.error(e);
    badge(tabId, "ERR", "#b00020");
  } finally {
    if (attached) { try { await chrome.debugger.detach({ tabId }); } catch {} }
  }
}

chrome.action.onClicked.addListener(capture);
