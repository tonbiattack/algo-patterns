import { createHash } from "node:crypto";
import { readdir, stat, writeFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";

/**
 * ビルド後の dist から Service Worker を生成する。
 *
 * - アプリの外枠（index.html・JS・CSS・アイコン・manifest）だけを先にキャッシュする
 * - 教材の HTML・OGP 画像は、開いたときにランタイムキャッシュへ入れる
 * - キャッシュ名にビルドごとの版を入れ、有効化時に古い版を消す
 * - 更新は自動適用せず、画面のバナーから選ばせる
 */
const dist = resolve("dist");
const PRECACHE = [
  "index.html",
  "favicon.svg",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/maskable-512.png",
];

async function filesIn(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await filesIn(path)));
    else out.push(path);
  }
  return out;
}

const all = await filesIn(dist);
const runtimeAsset = (file: string) => /\.(?:js|css)$/.test(file) && file.startsWith(join(dist, "assets"));
const precache = [
  ...PRECACHE.filter((file) => all.includes(join(dist, file))),
  ...all.filter(runtimeAsset).map((file) => relative(dist, file).split("\\").join("/")),
];

const stamp = createHash("sha256");
for (const file of all.sort()) {
  const info = await stat(file);
  stamp.update(`${relative(dist, file)}:${info.size}`);
}
const version = stamp.digest("hex").slice(0, 12);

const list = JSON.stringify(precache.map((file) => `./${file}`));

const worker = `/* 自動生成: scripts/pwa.mts。手で編集しない。 */
const VERSION = ${JSON.stringify(version)};
const PREFIX = "algo-atlas-";
const SHELL = "algo-atlas-shell-" + VERSION;
const RUNTIME = "algo-atlas-runtime-" + VERSION;
const PRECACHE = ${list};
const RUNTIME_LIMIT = 120;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(PRECACHE.map((path) => new URL(path, self.registration.scope).toString()))),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key.startsWith(PREFIX) && key !== SHELL && key !== RUNTIME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

async function trim(cache) {
  const keys = await cache.keys();
  if (keys.length <= RUNTIME_LIMIT) return;
  for (const request of keys.slice(0, keys.length - RUNTIME_LIMIT)) await cache.delete(request);
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(RUNTIME).then((cache) => cache.put(request, copy).then(() => trim(cache)));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || caches.match("./index.html", { ignoreSearch: true }) || Response.error();
        }),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(RUNTIME).then((cache) => cache.put(request, copy).then(() => trim(cache)));
          }
          return response;
        })
        .catch(() => cached || Response.error());
    }),
  );
});
`;

await writeFile(join(dist, "sw.js"), worker, "utf8");
console.log(`Service Worker: 版 ${version} / 先読み ${precache.length} 件`);
