// What moving everything from one writer to another costs in one go (#278). node bench-move.mjs <checkout> <empty dir>
const [, , R, dir] = process.argv;
const { openStore } = await import(`${R}/src/store.ts`);
const { updateEntry } = await import(`${R}/src/entries.ts`);
const { randomUUID } = await import('node:crypto');
const f = (key, kind, x = {}) => ({ key, label: key, kind, required: false, hidden: false, ...x });
const s = openStore(`${dir}/move-${Date.now()}.db`);
s.createType({ key: 'person', label: 'Person', fields: [f('name', 'text')] });
s.createType({ key: 'article', label: 'Article', fields: [f('title', 'text'), f('body', 'long_text'), f('writer', 'reference', { target: 'person' })] });
const body = 'The quay is shut until Friday, the harbour says. '.repeat(200);
const people = [100, 1000, 5000, 20000].map((n) => ({ n, a: s.createEntry('person', { name: `A${n}` }).id, b: s.createEntry('person', { name: `B${n}` }).id }));
s.transaction(() => { for (const { n, a } of people) for (let i = 0; i < n; i++) s.createEntry('article', { title: `T${i}`, body, writer: a }); });
const ms = (label, fn) => { const t = performance.now(); const r = fn(); console.log(label, (performance.now() - t).toFixed(0), 'ms'); return r; };
for (const { n, a, b } of people) {
  const refs = ms(`${n} who points here`, () => s.referrers(a));
  ms(`${n} moved, one transaction, through the validator`, () => s.transaction(() => {
    for (const { type, field, id } of refs) { const e = s.getEntry(type, id); const r = updateEntry(s, type, id, e.version, { [field]: b }); if (!r.ok) throw new Error(JSON.stringify(r)); }
  }));
  console.log('left', s.referrers(a).length, 'there', s.referrers(b).length);
}
s.close?.();
// Back again, 100 at a time with the others in between.
const s2 = openStore(`${dir}/${(await import('node:fs')).readdirSync(dir).filter((n) => n.endsWith('.db')).sort().at(-1)}`);
for (const { n, a, b } of people.slice(1)) {
  const t = performance.now(); let worst = 0;
  const refs = s2.referrers(b);
  for (let i = 0; i < refs.length; i += 100) {
    const l = performance.now();
    s2.transaction(() => { for (const { type, field, id } of refs.slice(i, i + 100)) { const e = s2.getEntry(type, id); s2.updateEntry(type, id, e.version, { ...e.data, [field]: a }); } });
    worst = Math.max(worst, performance.now() - l);
    await new Promise((r) => setImmediate(r));
  }
  console.log(n, 'in lots of 100, store only:', (performance.now() - t).toFixed(0), 'ms, longest', worst.toFixed(0), 'ms');
}
