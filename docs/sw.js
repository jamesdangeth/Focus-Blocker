/* Service worker của Vườn Cổ Tích
   - Khung web (HTML, CSS, JS, font, icon): lưu sẵn khi cài, mở được cả khi không có mạng.
   - Ảnh bìa: lưu dần khi xem.
   - Âm thanh (giọng kể, hộp nhạc): lưu khi nghe lần đầu, có hỗ trợ tua (Range) để Safari phát được từ bộ nhớ. */
const VERSION = "2026-12-13a";
const SHELL = "vct-shell-" + VERSION, IMG = "vct-img-v1", AUDIO = "vct-audio-v1", STORY_AUDIO_MAX = 80;
const PRECACHE = [
  "./", "index.html", "manifest.webmanifest",
  "assets/css/fonts.css", "assets/css/style.css",
  "assets/fonts/Baloo2-latin.woff2", "assets/fonts/Baloo2-latin-ext.woff2", "assets/fonts/Baloo2-vietnamese.woff2",
  "assets/fonts/Nunito-latin.woff2", "assets/fonts/Nunito-latin-ext.woff2", "assets/fonts/Nunito-vietnamese.woff2",
  "assets/img/favicon.svg", "assets/img/apple-touch-icon.png", "assets/img/icon-192.png", "assets/img/icon-512.png",
  "assets/js/icons.js", "assets/js/categories.js", "assets/js/data/co-tich-viet-nam.js", "assets/js/data/co-tich-the-gioi.js",
  "assets/js/data/ngu-ngon-cuoi-be-nghe.js", "assets/js/data/kien-thuc-tho-cam-nang.js", "assets/js/data/them-truyen.js",
  "assets/js/data/meta.js", "assets/js/data/en-1.js", "assets/js/data/en-2.js", "assets/js/data/audio.js",
  "assets/js/sounds.js", "assets/js/games.js", "assets/js/app.js"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("vct-shell-") && k !== SHELL).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const clean = url => url.split("#")[0].split("?")[0];

async function shellFirst(req) {           // HTML: lấy mạng trước để luôn có bản mới, mất mạng thì dùng bản đã lưu
  try {
    const res = await fetch(req);
    if (res.ok) (await caches.open(SHELL)).put("index.html", res.clone());
    return res;
  } catch (e) {
    return (await caches.match("index.html", { ignoreSearch: true })) || Response.error();
  }
}
async function staleWhileRevalidate(req, cacheName) {
  const cache = await caches.open(cacheName), hit = await cache.match(req, { ignoreSearch: true });
  const net = fetch(req).then(res => { if (res.ok && res.status === 200) cache.put(req, res.clone()); return res; }).catch(() => null);
  return hit || (await net) || Response.error();
}
async function trimStoryAudio(cache) {
  const keys = (await cache.keys()).filter(r => !r.url.includes("/audio/sounds/"));
  for (let i = 0; i < keys.length - STORY_AUDIO_MAX; i++) await cache.delete(keys[i]);
}
async function audio(e) {
  const req = e.request, url = clean(req.url), cache = await caches.open(AUDIO);
  const hit = await cache.match(url);
  if (!hit) {
    // chưa có: phát thẳng từ mạng, đồng thời tải trọn file vào bộ nhớ để lần sau nghe offline
    e.waitUntil(cache.add(url).then(() => trimStoryAudio(cache)).catch(() => {}));
    return fetch(req);
  }
  const range = req.headers.get("range");
  if (!range) return hit;
  const buf = await hit.arrayBuffer(), size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let a = m[1] ? +m[1] : 0, b = m[2] ? +m[2] : size - 1;
  if (!m[1] && m[2]) { a = size - +m[2]; b = size - 1; }
  b = Math.min(b, size - 1);
  if (a >= size || a > b) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
  return new Response(buf.slice(a, b + 1), { status: 206, headers: {
    "Content-Type": "audio/mpeg", "Content-Length": String(b - a + 1), "Content-Range": `bytes ${a}-${b}/${size}`, "Accept-Ranges": "bytes" } });
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate") return e.respondWith(shellFirst(req));
  if (url.pathname.endsWith(".mp3")) return e.respondWith(audio(e));
  if (url.pathname.includes("/assets/img/covers/")) return e.respondWith(staleWhileRevalidate(req, IMG));
  if (url.pathname.includes("/assets/")) return e.respondWith(staleWhileRevalidate(req, SHELL));
});

/* Trang Hộp nhạc gửi danh sách file để lưu sẵn nghe offline */
self.addEventListener("message", e => {
  if (e.data && e.data.type === "save-audio") {
    e.waitUntil((async () => {
      const cache = await caches.open(AUDIO); let done = 0;
      for (const u of e.data.urls) {
        try { if (!(await cache.match(u))) await cache.add(u); } catch (err) {}
        done++; e.source && e.source.postMessage({ type: "save-audio-progress", done, total: e.data.urls.length });
      }
    })());
  }
});
