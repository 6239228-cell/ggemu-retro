import { cpSync, writeFileSync } from 'node:fs';
cpSync('dist/server/index.js', 'dist/client/server-entry.js');
cpSync('dist/server/assets', 'dist/client/assets', { recursive: true });
writeFileSync('dist/client/_worker.js', `import server from "./server-entry.js";
export default { async fetch(req, env, ctx) {
  const url = new URL(req.url);
  if (url.pathname.startsWith("/assets/") || /\.(png|jpg|jpeg|svg|ico|json|js|css|woff2?|txt|xml)$/.test(url.pathname)) {
    const r = await env.ASSETS.fetch(req);
    if (r.status !== 404) return r;
  }
  return server.fetch(req, env, ctx);
} };
`);
