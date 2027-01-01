import { cpSync, writeFileSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
cpSync('dist/server/index.js', 'dist/client/server-entry.js');
cpSync('dist/server/assets', 'dist/client/assets', { recursive: true });
const builtins = ['fs','util','stream','zlib','buffer','assert','path','crypto','events','http','https','net','tls','url','os','tty','querystring','string_decoder','timers','worker_threads','async_hooks','diagnostics_channel','perf_hooks','readline','vm','module','process','child_process','dns','dgram','cluster','inspector','v8','trace_events','wasi','punycode','constants','domain','freelist','sys'];
function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.js')) {
      let s = readFileSync(p, 'utf8');
      const orig = s;
      for (const b of builtins) {
        s = s.split(`from"${b}"`).join(`from"node:${b}"`);
        s = s.split(`from '${b}'`).join(`from 'node:${b}'`);
        s = s.split(`from "${b}"`).join(`from "node:${b}"`);
        s = s.split(`import("${b}")`).join(`import("node:${b}")`);
        s = s.split(`require("${b}")`).join(`require("node:${b}")`);
      }
      if (s !== orig) writeFileSync(p, s);
    }
  }
}
walk('dist/client');
writeFileSync('dist/client/_worker.js', `import server from "./server-entry.js";
export default { async fetch(req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname.startsWith("/assets/") || /\.(png|jpg|jpeg|svg|ico|json|js|css|woff2?|txt|xml)$/.test(url.pathname)) {
    const r = await env.ASSETS.fetch(req);
    if (r.status !== 404) return r;
  }
  if (req.method === "GET" && !url.pathname.includes("/play")) {
    const cache = caches.default;
    const hit = await cache.match(req);
    if (hit) return hit;
    const res = await server.fetch(req, env, ctx);
    if (res.status === 200) {
      const copy = new Response(res.clone().body, res);
      copy.headers.set("Cache-Control", "public, max-age=60, s-maxage=600, stale-while-revalidate=86400");
      ctx.waitUntil(cache.put(req, copy.clone()));
      return copy;
    }
    return res;
  }
  return server.fetch(req, env, ctx);
} };
`);
