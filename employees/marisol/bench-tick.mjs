// node bench-tick.mjs <checkout> [entries]: ticking "No two the same" (#219) on 10 KB articles: everybody has a slug, nobody has (a new field), all doubled. How long everybody waits.
import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; const co = resolve(process.argv[2]), n = Number(process.argv[3] ?? 60000);
const { openStore } = await import(`${co}/src/store.ts`), { changeType } = await import(`${co}/src/types.ts`);
const words = 'harbour tide council ferry school market storm orchard bridge 서울'.split(' '); const body = Array.from({ length: 1500 }, (_, i) => words[(i * 7) % 10]).join(' ');
const s = openStore(join(mkdtempSync(join(process.env.TMPDIR, 'tick-')), 'd.sqlite')); const f = (key, kind) => ({ key, label: key, kind, required: false, hidden: false });
s.createType({ key: 'a', label: 'A', fields: [f('t', 'text'), f('b', 'long_text'), f('slug', 'text'), f('none', 'text'), f('same', 'text')] });
for (let i = 0; i < n; i += 1000) s.transaction(() => { for (let k = i; k < i + 1000; k++) s.createEntry('a', { t: `S ${k}`, b: `${k} ${body}`, slug: `story-${k}`, same: `twice-${k >> 1}` }); });
for (const key of ['slug', 'none', 'same']) { const ty = s.getType('a'); const t = performance.now(); const r = changeType(s, 'a', { version: ty.version, label: 'A', fields: ty.fields.map((x) => ({ from: x.key, label: x.label, kind: x.kind, required: false, unique: x.unique === true || x.key === key })) }); console.log(key, Math.round(performance.now() - t), 'ms', r.ok || r.message.length); }
s.close();
