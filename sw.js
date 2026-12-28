// 自动生成。编辑 tools/worker.txt，然后运行 node tools/precache.mjs。
const build = "5720229867e87e";
const files = [
  "assets/app.png",
  "assets/campus.webp",
  "assets/guide.css",
  "assets/home.css",
  "assets/library.css",
  "assets/mark.svg",
  "assets/qr.png",
  "assets/resources.css",
  "assets/site.css",
  "assets/study.css",
  "assets/touch.png",
  "assets/words.css",
  "data/cards.js",
  "data/course.js",
  "data/drills.js",
  "data/plans.js",
  "data/tasks.js",
  "data/units.js",
  "guide.html",
  "icon.png",
  "index.html",
  "js/common.js",
  "js/guide.js",
  "js/home.js",
  "js/icons.js",
  "js/library.js",
  "js/resources.js",
  "js/speech.js",
  "js/study.js",
  "js/words.js",
  "manifest.webmanifest",
  "resources.html",
  "review.pdf",
  "study.html",
  "tasks.tsv",
  "words.html"
];
const prefix = 'luojia-' + self.registration.scope + '-';
const bucket = prefix + build;
const root = new URL(self.registration.scope);
const allowed = new Set(files);
// 网络不稳时只重试失败的文件。所有资源齐备后再切换版本。
async function prepare(cache, name) {
  const url = new URL(name, root);
  if (await cache.match(url)) return;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await cache.add(new Request(url, { cache: 'reload' }));
      return;
    } catch (error) {
      if (attempt === 2) throw error;
      await new Promise((resolve) => setTimeout(resolve, 750 * (attempt + 1)));
    }
  }
}
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(bucket);
      const queue = [...files];
      await Promise.all(
        Array.from({ length: 4 }, async () => {
          while (queue.length) await prepare(cache, queue.shift());
        }),
      );
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k !== bucket && (k.startsWith(prefix) || k === 'whu-english-v4'))
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(root.href)) return;
  const url = new URL(req.url);
  const name = url.pathname.slice(root.pathname.length) || 'index.html';
  if (!allowed.has(name)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(bucket);
      const hit = await cache.match(new URL(name, root));
      if (!hit) return fetch(req);
      // iOS 的 PDF 阅读器有时会按字节范围读取文件。
      const range = req.headers.get('range');
      if (name !== 'review.pdf' || !range) return hit;
      const m = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!m) return hit;
      const bytes = await hit.arrayBuffer();
      const length = bytes.byteLength;
      const start = m[1] ? Number(m[1]) : Math.max(0, length - Number(m[2]));
      const end = m[1] && m[2] ? Math.min(length - 1, Number(m[2])) : length - 1;
      if (start > end || start >= length)
        return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + length } });
      return new Response(bytes.slice(start, end + 1), {
        status: 206,
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Length': String(end - start + 1),
          'Accept-Ranges': 'bytes',
          'Content-Range': 'bytes ' + start + '-' + end + '/' + length,
        },
      });
    })(),
  );
});
