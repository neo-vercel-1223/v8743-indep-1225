const crypto = require('crypto');
const fs = require('fs');
const bp = process.env.VERCEL_AUTOMATION_BYPASS_SECRET || '';
const label = fs.existsSync('mark.txt') ? fs.readFileSync('mark.txt', 'utf8').trim() : 'no-mark';
const sha12 = bp ? crypto.createHash('sha256').update(bp).digest('hex').slice(0, 12) : 'none';
const out = {
  label: label,
  vercelEnv: process.env.VERCEL_ENV || null,
  targetEnv: process.env.VERCEL_TARGET_ENV || null,
  bypassLen: bp.length,
  bypassSha12: sha12,
  bypassFirst4: bp.slice(0, 4),
  vercelUrl: process.env.VERCEL_URL || null,
  prodUrl: process.env.VERCEL_PROJECT_PRODUCTION_URL || null,
  commitSha: process.env.VERCEL_GIT_COMMIT_SHA || null,
  commitRef: process.env.VERCEL_GIT_COMMIT_REF || null,
  commitOrg: process.env.VERCEL_GIT_REPO_OWNER || null
};
(async () => {
  const urls = [];
  if (out.prodUrl) urls.push('https://' + out.prodUrl + '/');
  if (out.vercelUrl) urls.push('https://' + out.vercelUrl + '/');
  out.fetch = {};
  for (const u of urls) {
    try {
      const r0 = await fetch(u, { redirect: 'manual' });
      const b0 = await r0.text();
      const r1 = await fetch(u, { redirect: 'manual', headers: { 'x-vercel-protection-bypass': bp } });
      const b1 = await r1.text();
      const r2 = await fetch(u, { redirect: 'manual', headers: { 'x-vercel-protection-bypass': 'feedback-control-not-the-secret' } });
      out.fetch[u] = { anonStatus: r0.status, anonBodyHead: b0.slice(0, 60), bypassStatus: r1.status, bypassBody: b1.slice(0, 200), wrongStatus: r2.status };
    } catch (e) { out.fetch[u] = { error: String(e) }; }
  }
  fs.mkdirSync('public', { recursive: true });
  fs.writeFileSync('public/probe.json', JSON.stringify(out, null, 2));
  console.log('V8743PROBE ' + JSON.stringify(out));
})();
