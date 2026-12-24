import { test } from 'node:test';
import assert from 'node:assert/strict';
import { updateEntry, deleteEntry } from '../src/entries.ts';
import { bringBack, fixPublished, unpublish } from '../src/publishing.ts';
import { timeNow, TimedPublishing } from '../src/timed.ts';
import { createType } from '../src/types.ts';
import { world } from './world.ts';
const unq = (t: string) => t.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&');
const words = (p: string) => unq(p.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ');
const count: Record<string, number> = {};
const hit = (k: string) => (count[k] = (count[k] ?? 0) + 1);
for (let seed = 1; seed <= Number(process.env.SEEDS ?? 10); seed++) test(`walk ${seed}`, async (t) => {
  let x = seed * 7919; const rnd = (n: number) => { x = (x * 1103515245 + 12345) % 2147483648; return Math.floor((x / 2147483648) * n); };
  let clock = new Date(2031, 0, 15, 14, 20).getTime();
  t.mock.timers.enable({ apis: ['Date'], now: clock });
  const { store, send, add } = await world(t);
  assert.ok(createType(store, { label: 'Story', publishing: true, fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Price', kind: 'number', required: false }, { label: 'Follows', kind: 'reference', target: 'story', required: false }] }).ok);
  const list = '/admin/types/story/entries';
  const ids = [add('story', { title: 'A' }).id, add('story', { title: 'B' }).id];
  const pages: { url: string; page: string }[] = [];
  const trail: string[] = [];
  const outState = (id: string) => { const e = store.getEntry('story', id); return JSON.stringify([e?.data ?? null, store.getUnpublished(id) ? 'off' : 'on']); };
  const visible = (id: string) => { const e = store.getEntry('story', id); return e && !store.getUnpublished(id) ? JSON.stringify(e.data) : null; };
  const keep = async (url: string) => { let r = await send('GET', url); if (r.status === 303) r = await send('GET', r.to); assert.ok(r.status < 500, url); if (r.status === 200) pages.push({ url, page: r.page }); if (pages.length > 12) pages.splice(rnd(pages.length), 1); return r.page; };
  for (let step = 0; step < 150; step++) {
    const what = rnd(14); const id = ids[rnd(ids.length)]!;
    if (what < 3) { await keep(`${list}/${id}`); continue; }
    if (what === 13) { if (ids.length < 5) await keep(`${list}/new`); continue; }
    if (what === 3) {
      clock += [60_000, 3600_000, 8 * 3600_000][rnd(3)]!; t.mock.timers.setTime(clock);
      const before = new Map(ids.map((one) => [one, { v: visible(one), now: timeNow(store, one), at: Date.parse(store.getTimed(one)?.due ?? '') }]));
      await new TimedPublishing(store, () => {}).look();
      for (const one of ids) { const b = before.get(one)!; if (b.now?.how === 'going') assert.equal(visible(one), b.v, 'early'); if (b.now?.how === 'due' && store.getTimed(one)?.refused) hit('refused'); else if (b.now?.how === 'due') hit('went'); }
      continue;
    }
    if (what === 4) { const e = store.getEntry('story', id); if (e && rnd(2)) { updateEntry(store, 'story', id, e.version, { price: rnd(5) }); trail.push(`fix ${id}`); } continue; }
    if (what === 5) { if (rnd(3) === 0) { unpublish(store, 'story', id); trail.push(`unpublish ${id}`); if (store.getEntry('story', id)) assert.equal(store.getTimed(id), undefined); } continue; }
    // A form on an old page, one of its buttons.
    const one = pages[rnd(3) ? Math.max(0, pages.length - 1 - rnd(2)) : rnd(pages.length)]; if (!one) continue;
    const forms = [...one.page.matchAll(/<form method="post" action="([^"]*)"[\s\S]*?<\/form>/g)].filter(([, a]) => !a!.includes('logout'));
    const links = [...one.page.matchAll(/<a href="([^"]*\/time\?[^"]*)"/g)];
    if (links.length && rnd(3) === 0) { await keep(unq(links[0]![1]!)); hit('change'); continue; }
    const f = forms[rnd(forms.length)]; if (!f) continue;
    const [whole, action] = f; const sent: Record<string, string> = {};
    for (const [tag] of whole.matchAll(/<input[^>]*>/g)) { const n = / name="([^"]*)"/.exec(tag)?.[1]; if (!n) continue; if (tag.includes('type="radio"') && !(tag.includes(' checked') || rnd(2))) continue; sent[n] = unq(/ value="([^"]*)"/.exec(tag)?.[1] ?? ''); }
    for (const [, n, o] of whole.matchAll(/<select[^>]* name="([^"]*)"[^>]*>([\s\S]*?)<\/select>/g)) { const all = [...o!.matchAll(/<option value="([^"]*)"/g)].map((m) => m[1]!); sent[n!] = rnd(4) ? (/<option value="([^"]*)" selected>/.exec(o!)?.[1] ?? '') : all[rnd(all.length)]!; }
    if ('f_title' in sent && rnd(2)) sent.f_title = rnd(12) ? `T${rnd(4)}` : '';
    if ('f_price' in sent && rnd(3) === 0) sent.f_price = String(rnd(4));
    if ('f_when' in sent) { const d = new Date(clock + (rnd(12) - 1) * 3600_000); sent.f_when = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; }
    const names = [...whole.matchAll(/<button([^>]*)>/g)].map((m) => / name="([^"]*)"/.exec(m[1]!)?.[1]).filter((n) => n !== 'lists' && n !== 'find');
    const button = names[rnd(names.length)]; if (button) sent[button] = '1';
    const target = unq(action!); const about = /entries\/([0-9a-f-]{36})/.exec(target)?.[1] ?? sent.id;
    const before = new Map([...ids, about!].map((i) => [i, { out: outState(i), vis: visible(i), timed: store.getTimed(i), now: timeNow(store, i) }]));
    const r = await send('POST', target, sent);
    trail.push(`${target} ${JSON.stringify(sent)} -> ${r.status} ${r.to}`);
    const tell = () => trail.slice(-6).join('\n');
    assert.ok(r.status < 500, tell());
    if (!ids.includes(about!) && (store.getEntry('story', about!) || store.getWaiting('story', about!))) ids.push(about!);
    for (const [i, b] of before) {
      const pending = b.now && ['going', 'stuck'].includes(b.now.how);
      const went = visible(i) !== b.vis && visible(i) !== null;
      if (went && pending && !target.endsWith('/published')) {
        assert.ok(target.endsWith('/publish') && sent.n === String(b.timed!.n), `sent out before its time, not asked: ${tell()}`); hit('now');
        assert.ok(words(one.page).includes('Publish now instead of'), tell());
      }
      if (i !== about) assert.equal(outState(i), b.out);
    }
    if (target.endsWith('/time') && r.status === 303 && r.to.includes('timeSet')) hit('set');
    if (target.endsWith('/off')) hit(`off ${r.status} ${/(back|went)=\w+/.exec(r.to)?.[0]?.replace(/=\d+/, '')}`);
    if (r.status === 422) { hit(`422 ${target.split('/').at(-1)!.slice(0, 7).replace(/^[0-9a-f]{7}$/, 'form')}`); if (rnd(4) === 0) pages.push({ url: target, page: r.page }); }
    if (r.status === 303) {
      const p = await keep(r.to); const w = words(p);
      // What the page says is so.
      const now = timeNow(store, /entries\/([0-9a-f-]{36})/.exec(r.to)?.[1] ?? about!);
      if (/\/entries\/[0-9a-f-]{36}(\?|$)/.test(r.to)) {
        const has = (s: string) => w.includes(s);
        assert.equal(has('Whatever is saved here by then'), now?.how === 'going', tell() + w);
        assert.equal(has("this won't go out") || has("This won't go out"), now?.how === 'stuck', tell() + w);
        assert.equal(has("This didn't go out"), now?.how === 'refused', tell());
        if (has('It went out at')) hit('went out said');
        if (has('It still goes out')) assert.equal(now?.how, 'going');
        if (now) hit(now.how);
      }
    }
  }
});
test('count', () => console.log(count));
