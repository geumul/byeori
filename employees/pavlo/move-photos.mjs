// The move's second night: every article gets its pictures. Per article: upload 1 lead photo + 3 for the body, then
// one PATCH that puts all four in, then the next (as docs/api.md says). Sends one at a time. Run it again and it
// skips the articles that already have their lead photo.
//   node move-photos.mjs <photo dir> [articles]       TOKEN_FILE=token
import { readFileSync, readdirSync, appendFileSync } from 'node:fs';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const token = readFileSync(process.env.TOKEN_FILE ?? 'token', 'utf8').trim();
const [dir, want = 250] = process.argv.slice(2);
const files = readdirSync(dir).sort();
const auth = { authorization: `Bearer ${token}` };
const log = (o) => appendFileSync('moved.jsonl', JSON.stringify({ at: Date.now(), ...o }) + '\n');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function call(path, init = {}) {
  for (;;) {
    const s = performance.now();
    const r = await fetch(`${BASE}/api/types/article/${path}`, { ...init, headers: { ...auth, ...init.headers } });
    const j = await r.json();
    if (r.status === 429) { log({ busy: path }); await sleep(1000); continue; }
    return { status: r.status, j, ms: Math.round(performance.now() - s) };
  }
}
let n = 0;
async function upload(field) {
  const name = files[n++ % files.length];
  const bytes = readFileSync(`${dir}/${name}`);
  const r = await call(`fields/${field}/pictures`, { method: 'POST', body: bytes });
  log({ upload: name, field, status: r.status, ms: r.ms, in: bytes.length, ...(r.status === 201 ? { w: r.j.width, h: r.j.height } : { error: r.j.error?.message }) });
  return r.status === 201 ? r.j : null;
}
const list = [];
let cursor = '';
while (list.length < Number(want)) { const { j } = await call(`entries?limit=200${cursor}`); list.push(...j.entries); if (!j.next) break; cursor = `&cursor=${j.next}`; }
let done = 0, skipped = 0, refused = 0;
const start = Date.now();
for (const listed of list.slice(0, Number(want))) {
  let { j: e } = await call(`entries/${listed.id}`);
  if (e.data.photo) { skipped++; continue; }
  const lead = await upload('photo');
  const inBody = [];
  for (let i = 0; i < 3; i++) inBody.push(await upload('body'));
  for (let tries = 0; tries < 3; tries++) {
    const lines = (e.data.body ?? '').split('\n');
    inBody.filter(Boolean).forEach((p, i) => lines.splice(Math.floor(((i + 1) * lines.length) / 4) + i, 0, '', `![from the old system](picture:${p.id}) Photo ${i + 1}.`, ''));
    const data = { body: lines.join('\n'), ...(lead ? { photo: { url: lead.url, description: 'from the old system' } } : {}) };
    const r = await call(`entries/${e.id}`, { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ version: e.version, data }) });
    if (r.status === 200) { log({ saved: e.id, ms: r.ms }); done++; break; }
    log({ refusedSave: e.id, status: r.status, error: r.j.error });
    refused++;
    if (r.j.error?.code !== 'stale') break;
    ({ j: e } = await call(`entries/${e.id}`));
  }
  if ((done + skipped) % 25 === 0) console.log(`${done} saved, ${skipped} skipped, ${refused} refused, ${n} uploads, ${Math.round((Date.now() - start) / 1000)} s`);
}
console.log(`done: ${done} saved, ${skipped} skipped, ${refused} refused, ${n} uploads, ${Math.round((Date.now() - start) / 1000)} s`);
