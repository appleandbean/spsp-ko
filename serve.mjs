// 시험용 정적 서버(이 PC에서만 열림): node serve.mjs → http://localhost:8096/
// 실제 사용은 GitHub Pages(site/ 게시)에서 한다. SharedArrayBuffer 를 쓰므로 교차 출처 격리 헤더를 붙인다
// (게시본에서는 coi-serviceworker.min.js 가 같은 일을 한다).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const pub = path.join(path.dirname(fileURLToPath(import.meta.url)), "site");
const port = Number(process.env.PORT || 8096);
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".wasm": "application/wasm", ".gz": "application/gzip", ".wav": "audio/wav",
  ".png": "image/png", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8",
};
http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400); return res.end(); }
  if (p.endsWith("/")) p += "index.html";
  const f = path.normalize(path.join(pub, p));
  const rel = path.relative(pub, f);
  if (rel.startsWith("..") || path.isAbsolute(rel)) { res.writeHead(403); return res.end(); }
  fs.stat(f, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end("404"); }
    res.writeHead(200, {
      "content-type": MIME[path.extname(f).toLowerCase()] || "application/octet-stream", "content-length": st.size,
      "cache-control": "no-cache", "cross-origin-opener-policy": "same-origin", "cross-origin-embedder-policy": "require-corp",
      "cross-origin-resource-policy": "same-origin",
    });
    fs.createReadStream(f).pipe(res);
  });
}).listen(port, "127.0.0.1", () => console.log(`[열혈시대극 SPSP 모바일] 시험 서버: http://localhost:${port}/`));
