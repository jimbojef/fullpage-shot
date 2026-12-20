// Stitches PNG tiles into one image and returns a blob URL (needed for large downloads).
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.target !== "offscreen") return;
  if (msg.type === "revoke") { URL.revokeObjectURL(msg.url); return; }
  if (msg.type === "stitch") {
    (async () => {
      const total = msg.tiles.reduce((s, t) => s + t.h, 0);
      const canvas = new OffscreenCanvas(msg.width, total);
      const ctx = canvas.getContext("2d");
      let pos = 0;
      for (const t of msg.tiles) {
        const bin = atob(t.b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const bmp = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
        ctx.drawImage(bmp, 0, pos);
        pos += bmp.height;
        bmp.close();
      }
      const blob = await canvas.convertToBlob({ type: "image/png" });
      sendResponse({ url: URL.createObjectURL(blob) });
    })().catch((e) => sendResponse({ error: String(e) }));
    return true;
  }
});
