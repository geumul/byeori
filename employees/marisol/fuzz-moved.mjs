// fuzz-moved.mjs <absolute checkout> [rounds] (SEED=, #356 piece 1): does "Apps now get …, X changed that" under a waiting box say what Publish asks, and is it really X. BAD if not. Also counts how often it names nobody.
const [co, rounds = '1500'] = process.argv.slice(2); const { mkdtempSync } = await import('node:fs'); const m = (f) => import(`${co}/src/${f}`);
const { openStore } = await m('store.ts'), T = await m('types.ts'), P = await m('publishing.ts'), E = await m('entries.ts'), { buildApp } = await m('app.ts'), { valueMark } = await m('marks.ts'), { valuesOf, sentBoxes } = await m('admin-entries.ts'), { markOf } = await m('marks.ts');
const s = openStore(mkdtempSync((process.env.TMPDIR ?? '/tmp') + '/fm-') + '/x.sqlite'), f = (label, kind, x = {}) => ({ label, kind, required: false, ...x });
const must = (r) => { if (!r.ok) throw new Error(JSON.stringify(r)); return r; };
let seed = Number(process.env.SEED ?? 7), bad = 0; const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647), pick = (l) => l[Math.floor(rnd() * l.length)], BAD = (...x) => { if (bad++ < 8) console.log('BAD', ...x); };
must(T.createType(s, { label: 'Writer', fields: [f('Name', 'text')], publishing: true }));
must(T.createType(s, { label: 'Story', fields: [f('Title', 'text'), f('Price', 'number'), f('Body', 'long_text'), f('Writer', 'reference', { to: 'writer', target: 'writer' })], publishing: true }));
const W = ['Ana', 'Bo', 'Cy'].map((name) => must(E.createEntry(s, 'writer', { name })).entry.id);
const app = buildApp({ store: s, password: 'pw', wrongGuessDelayMs: 0 }); await app.ready();
const login = await app.inject({ method: 'POST', url: '/admin/login', payload: 'password=pw', headers: { 'content-type': 'application/x-www-form-urlencoded', 'sec-fetch-site': 'same-origin' } }); const cookie = String(login.headers['set-cookie']).split(';')[0];
const ids = [0, 1, 2].map((i) => must(E.createEntry(s, 'story', { title: 't' + i, price: 1, body: 'b', writer: W[0] })).entry.id);
const by = (name) => ({ token: name, made: '2026-01-01T00:00:00.000Z' }), names = ['kim', 'lee', 'sam'], keys = ['title', 'price', 'body', 'writer'];
const val = (k) => k === 'price' ? pick([1, 2, 3, null]) : k === 'writer' ? pick([...W, null]) : k === 'body' ? pick(['b', 'c', 'd\ne', null]) : pick(['t', 'u', 'v', null]);
const get = (e, k) => (Object.hasOwn(e.data, k) ? e.data[k] : null) ?? null;
const last = new Map(); const did = {}; const count = (k) => (did[k] = (did[k] ?? 0) + 1);
const live = (id, name, run) => { const a = s.getEntry('story', id); const r = run(a); const b = s.getEntry('story', id); if (r?.ok) for (const k of keys) if (valueMark(get(a, k)) !== valueMark(get(b, k))) last.set(id + k, name); return r; };
for (let i = 0; i < Number(rounds); i++) {
  const id = pick(ids), x = rnd(), k = pick(keys), name = pick(names); let what = '';
  if (x < .3) { what = 'script'; live(id, name, (a) => E.updateEntry(s, 'story', id, a.version, { [k]: val(k) }, by(name))); }
  else if (x < .6) { what = 'save'; const e = s.getEntry('story', id), w = s.getWaiting('story', id), t = s.getType('story'), q = new URLSearchParams({ w: String(w?.version ?? 0) }); for (const [key, v] of valuesOf(t, { ...e, data: { ...e.data, ...w?.data } })) { q.set('m_' + key, markOf(v)); q.set('f_' + key, key === k ? String(val(k) ?? '') : v); } const r = P.saveWaiting(s, 'story', id, sentBoxes(t, q), (one) => valuesOf(t, one), by('ana')); if (!r.ok) what += ' ' + r.reason; }
  else if (x < .68) { what = 'fix'; const t = s.getType('story'); live(id, name, (e) => { const q = new URLSearchParams(); for (const [key, v] of valuesOf(t, e)) { q.set('m_' + key, markOf(v)); q.set('f_' + key, key === k ? String(val(k) ?? '') : v); } return P.fixPublished(s, 'story', id, e.version, sentBoxes(t, q), (one) => valuesOf(t, one), by(name)); }); }
  else if (x < .74) { what = 'publish'; const w = s.getWaiting('story', id); if (w) live(id, 'ana', (e) => P.publish(s, 'story', id, { waiting: w.version, entry: e.version, unpublished: s.getUnpublished(id)?.n }, by('ana'))); }
  else if (x < .78) { what = 'throw'; const w = s.getWaiting('story', id); if (w) P.throwAway(s, 'story', id, w.version); }
  else if (x < .81) { what = 'back'; const g = s.listThrown('story', id); if (g.length) P.bringBack(s, 'story', pick(g).version); }
  else if (x < .86) { what = 'writer off and on'; const w = pick(W); const u = s.getUnpublished(w); if (u) P.publish(s, 'writer', w, { waiting: 0, entry: s.getEntry('writer', w).version, unpublished: u.n }); else P.unpublish(s, 'writer', w); }
  else if (x < .9) { what = 'off and on'; const u = s.getUnpublished(id); if (u) { const w = s.getWaiting('story', id); live(id, 'admin', (e) => P.publish(s, 'story', id, { waiting: w?.version ?? 0, entry: e.version, unpublished: u.n }, 'admin')); } else P.unpublish(s, 'story', id); }
  else if (x < .91) { what = 'forget'; s.removeSaves('story', id); }
  else if (x < .93) { what = 'many'; for (let j = 0; j < 24; j++) live(id, 'loop', (a) => E.updateEntry(s, 'story', id, a.version, { title: 'x' + j }, by('loop'))); }
  count(what);
  for (const one of ids) {
    const w = s.getWaiting('story', one); if (!w) continue; const e = s.getEntry('story', one), off = s.getUnpublished(one);
    const page = (await app.inject({ url: `/admin/types/story/entries/${one}`, headers: { cookie } })).payload;
    const ask = P.publish(s, 'story', one, { waiting: w.version, entry: e.version, unpublished: off?.n }, null, {});
    const asked = ask.reason === 'clash' ? ask.keys : []; if (!ask.ok && ask.reason !== 'clash') { count('not asked: ' + ask.reason); continue; }
    keys.forEach((key, n) => {
      const line = (new RegExp(`id="field-${s.getType('story').fields.findIndex((y) => y.key === key)}-kept"[^>]*>([\\s\\S]*?)</p>`).exec(page)?.[1] ?? '').replace(/<[^>]+>/g, '').replaceAll('&#39;', "'");
      const moved = /change here was started/.test(line); if (off) { if (moved) BAD('said on one that is off', line); return; }
      if (moved !== asked.includes(key)) return BAD(i, what, key, 'line and Publish differ', JSON.stringify(line), asked);
      if (!moved) return; const who = /The token (\w+) changed/.exec(line)?.[1]; if (!who) return count('names nobody'); count('names'); if (who !== last.get(one + key)) BAD(i, what, key, who, 'is not', last.get(one + key), line);
    });
  }
}
console.log(did, bad, 'bad'); process.exit(0);
