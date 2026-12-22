// node probe-ref-rules.mjs <checkout> <empty dir> [entries]
// Reference rules at the level the API and admin use: odd ids, a random storm of creates, saves, deletes, field removals,
// purges and type changes with `ref` compared to `data`, then how long things take when there's a lot of them.
import { DatabaseSync } from 'node:sqlite';
import { resolve, join } from 'node:path';
import { rmSync } from 'node:fs';
const [co, dir, n = '100000'] = process.argv.slice(2);
const at = (p) => import(resolve(co, 'src', p));
const { openStore } = await at('store.ts');
const { createEntry, updateEntry, deleteEntry } = await at('entries.ts');
const { createType, changeType, purgeField } = await at('types.ts');
const open = (name) => { const p = join(dir, name); rmSync(p, { force: true }); return [openStore(p), p]; };
const q = (p, sql) => { const d = new DatabaseSync(p, { readOnly: true }); try { return d.prepare(sql).all(); } finally { d.close(); } };
const text = { label: 'Name', kind: 'text', required: false };
const ref = (label, target, required = false) => ({ label, kind: 'reference', required, target });
const must = (r) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
const tryIt = (fn) => { try { const r = fn(); return r.ok ? 'ok ' + JSON.stringify(r.entry?.data ?? '') : (r.reason ?? '') + ' ' + (r.fields?.[0]?.message ?? r.message ?? ''); } catch (e) { return 'THREW ' + e.message; } };

{ // 1. odd ids
  const [s] = open('odd.db');
  must(createType(s, { label: 'Person', fields: [text] }));
  must(createType(s, { label: 'Recipe', fields: [text, ref('Cook', 'person')] }));
  const ana = must(createEntry(s, 'person', { name: 'Ana' })).entry.id;
  for (const v of ['', '   ', '\t', ' ', null, false, [], {}, [ana], ana.toUpperCase(), ` ${ana} `, ana + '\0', '\0', ana])
    console.log(JSON.stringify(v), '->', tryIt(() => createEntry(s, 'recipe', { cook: v })));
  s.close();
}

{ // 2. storm
  let threw = 0, wrong = 0, steps = 0, refusedDeletes = 0, dangling = 0;
  for (let seed = 1; seed <= 30; seed++) {
    let x = seed * 7919; const rnd = (k) => ((x = (x * 1103515245 + 12345) & 0x7fffffff) >> 8) % k;
    const [s, p] = open(`storm${seed}.db`);
    must(createType(s, { label: 'A', fields: [text] }));
    must(createType(s, { label: 'B', fields: [text, ref('To', 'a'), ref('Self', 'b')] }));
    must(changeType(s, 'a', { version: 1, label: 'A', fields: [{ ...text, from: 'name' }, ref('Back', 'b')] }));
    const refs = { a: { back: 'b' }, b: { to: 'a', self: 'b' } };
    const ids = { a: [], b: [] };
    const pick = (l) => l[rnd(l.length)];
    for (let i = 0; i < 400; i++) {
      steps++;
      const t = pick(['a', 'b']);
      const visible = s.getType(t).fields.filter((f) => !f.hidden && f.kind === 'reference').map((f) => f.key);
      const data = {};
      for (const k of visible) if (rnd(3)) data[k] = rnd(5) ? pick(ids[refs[t][k]]) ?? null : null;
      try {
        const what = rnd(20);
        if (what < 8) { const r = createEntry(s, t, data); if (r.ok) ids[t].push(r.entry.id); }
        else if (what < 13 && ids[t].length) { const id = pick(ids[t]); updateEntry(s, t, id, s.getEntry(t, id).version, data); }
        else if (what < 18 && ids[t].length) {
          const id = pick(ids[t]); const r = deleteEntry(s, t, id, s.getEntry(t, id).version);
          if (r.ok) ids[t] = ids[t].filter((o) => o !== id); else refusedDeletes++;
        } else if (what === 18) {
          const now = s.getType(t); const flip = pick(Object.keys(refs[t]));
          const fields = now.fields.filter((f) => (f.key === flip ? f.hidden : !f.hidden)).map((f) => ({ from: f.key, label: f.label, kind: f.kind, required: false }));
          changeType(s, t, { version: now.version, label: now.label, fields });
        } else { const now = s.getType(t); const hid = now.fields.find((f) => f.hidden); if (hid) must(purgeField(s, t, hid.key, now.version)); }
      } catch (e) { threw++; console.log('THREW', seed, i, e.message); }
    }
    const kept = new Set(q(p, 'select id from entry').map((r) => r.id));
    const want = q(p, 'select id, type, data from entry').flatMap((r) => { const d = JSON.parse(r.data); return Object.keys(refs[r.type]).filter((k) => d[k] != null).map((k) => { if (!kept.has(d[k])) dangling++; return `${r.id} ${k} ${d[k]}`; }); }).sort();
    const have = q(p, 'select * from ref').map((r) => `${r.source} ${r.field} ${r.target}`).sort();
    if (want.join() !== have.join()) wrong++;
    s.close();
  }
  console.log('storm', { steps, threw, wrong, dangling, refusedDeletes });
}

{ // 3. time
  const N = Number(n), [s] = open('big.db');
  const ms = (label, fn) => { const t = performance.now(); const r = fn(); console.log(label, (performance.now() - t).toFixed(0), 'ms', r?.ok ? 'ok' : JSON.stringify(r).slice(0, 160)); return r; };
  must(createType(s, { label: 'Person', fields: [text] }));
  must(createType(s, { label: 'Recipe', fields: [text, ref('Cook', 'person')] }));
  must(createType(s, { label: 'Plain', fields: [text] }));
  const people = Array.from({ length: 100 }, (_, i) => must(createEntry(s, 'person', { name: `P${i}` })).entry.id);
  s.transaction(() => { for (let i = 0; i < N; i++) { must(createEntry(s, 'recipe', { name: 'x'.repeat(1000), cook: people[0] })); must(createEntry(s, 'plain', { name: 'x'.repeat(1000) })); } });
  const tighten = (t, more) => changeType(s, t, { version: s.getType(t).version, label: t, fields: [{ ...text, from: 'name', required: !s.getType(t).fields[0].required }, ...more] });
  const cook = [{ ...ref('Cook', 'person'), from: 'cook' }];
  ms(`tighten ${N} without a reference`, () => tighten('plain', []));
  ms(`tighten ${N} with one`, () => tighten('recipe', cook));
  ms(`delete refused, ${N} point at it`, () => { const r = deleteEntry(s, 'person', people[0], 1); return { count: r.groups[0].count, more: r.groups[0].more }; });
  ms('delete refused, 0 point at it', () => deleteEntry(s, 'person', people[1], 1));
  s.close();
}
