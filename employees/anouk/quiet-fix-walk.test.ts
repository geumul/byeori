import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createType } from '../src/types.ts';
import { updateEntry } from '../src/entries.ts';
import { throwAway } from '../src/publishing.ts';
import { world } from './world.ts';
const unq = (s: string) => s.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&amp;','&');
function boxes(page: string) {
  const form = [...page.matchAll(/<form method="post"[\s\S]*?<\/form>/g)].map(([o]) => o).find((o) => / name="f_name"/.test(o));
  if (!form) return;
  const sent: Record<string,string> = {};
  for (const [tag] of form.matchAll(/<input[^>]*>/g)) {
    const n = / name="([^"]*)"/.exec(tag)?.[1];
    if (!n || (/type="(radio|checkbox)"/.test(tag) && !/ checked[ >]/.test(tag))) continue;
    sent[n] = unq(/ value="([^"]*)"/.exec(tag)?.[1] ?? 'on');
  }
  for (const [, n, x] of form.matchAll(/<textarea[^>]* name="([^"]*)"[^>]*>\n([\s\S]*?)<\/textarea>/g)) sent[n!] = unq(x!);
  return sent;
}
const KEYS = ['name','price','story'];
test('walk', async (t) => {
  let bad = 0, pubs = 0, asked = 0, picks = 0, over = 0, saves = 0;
  const codes: Record<string, number> = {};
  for (let seed = 1; seed <= Number(process.env.SEEDS ?? 8); seed++) {
    let r = seed * 7919; const rnd = () => ((r = (r * 1103515245 + 12345) % 2147483648) / 2147483648);
    const { store, send, add } = await world(t);
    assert.ok(createType(store, { label: 'Dish', publishing: true, fields: [{label:'Name',kind:'text',required:true},{label:'Price',kind:'number',required:false},{label:'Story',kind:'long_text',required:false}] }).ok);
    const e = add('dish', { name: 'n0', price: 1000, story: 'story 0 ' + 'x'.repeat(100) });
    const url = `/admin/types/dish/entries/${e.id}`;
    let n = 1; const val = (k: string) => { n++; return k === 'price' ? 1000 + n : k === 'story' ? `story ${n} ` + 'x'.repeat(100) : `n${n}`; };
    // What a person had on the screen for this box, as apps get it, when their change began to wait or when they picked.
    const seen: Record<string, unknown> = {};
    const pool: { sent: Record<string,string>; page: string; shown: Set<string> }[] = [];
    const put = (page: string, up?: Set<string>) => { const b = boxes(page)!; pool.push({ sent: b, page, shown: new Set([...(up ?? []), ...KEYS.map((k) => b['f_'+k]!)]) }); };
    const live = () => ({ ...store.getEntry('dish', e.id)!.data }); const wait = () => store.getWaiting('dish', e.id)?.data ?? {};
    for (let step = 0; step < 400; step++) {
      const x = rnd();
      if (x < 0.2) { const k = KEYS[Math.floor(rnd()*3)]!; const cur = store.getEntry('dish', e.id)!; assert.ok(updateEntry(store, 'dish', e.id, cur.version, { [k]: rnd() < 0.15 && k in wait() ? wait()[k] : val(k) }).ok); continue; }
      if (x < 0.23) { const w = store.getWaiting('dish', e.id); if (w) throwAway(store, 'dish', e.id, w.version); for (const k of KEYS) delete seen[k]; continue; }
      if (x < 0.5 || pool.length === 0) { const { page } = await send('GET', url); put(page); if (pool.length > 6) pool.shift(); continue; }
      const one = pool[rnd() < 0.5 ? pool.length - 1 : Math.floor(rnd()*pool.length)]!;
      const sent = { ...one.sent };
      for (const k of KEYS) { if (rnd() < 0.35) sent[`f_${k}`] = String(rnd() < 0.1 ? live()[k] : val(k)); if (rnd() < 0.2) sent[`l_${k}`] = 'old'; if (`t_${k}` in sent && rnd() < 0.8) { sent[`pick_${k}`] = rnd() < 0.7 ? 'yours' : 'theirs'; picks++; } }
      if (rnd() < 0.5) sent.publish = '1';
      const before = live(), had = wait();
      const done = await send('POST', url, sent);
      codes[done.status] = (codes[done.status] ?? 0) + 1;
      if (done.status === 422 && boxes(done.page)) { put(done.page, one.shown); if (/What apps get/.test(done.page)) asked++; }
      if (done.status !== 303) { assert.deepEqual(live(), before); continue; }
      saves++;
      const after = live(), now = wait();
      for (const k of KEYS) {
        const L = before[k];
        // It was in the page: as the box's own words, or on the question that was answered.
        if (!(k in had) && one.shown.has(String(L))) seen[k] = L;
        if (sent[`pick_${k}`] && one.page.includes(String(L))) seen[k] = L;
        if (after[k] !== L) { over++; if (seen[k] !== L) { bad++; if (bad < 9) console.log(JSON.stringify({had: String(had[k]).slice(0,9), now: String(now[k]).slice(0,9), box: String(one.sent['f_'+k]).slice(0,9), typed: sent['f_'+k]!.slice(0,9), pick: sent['pick_'+k], t: one.sent['t_'+k], a: one.sent['a_'+k], onPage: one.page.includes(String(L)), picked: one.page.match(/What apps get[^<]{0,20}/g), pub: sent.publish}), 'BAD', seed, step, k, 'live', String(L).slice(0,10), 'seen', String(seen[k]).slice(0,10), 'became', String(after[k]).slice(0,10)); } }
        if (!(k in now)) delete seen[k];
      }
      if (after.name !== before.name || after.price !== before.price || after.story !== before.story) pubs++;
    }
  }
  console.log({ bad, pubs, asked, picks, over, saves, codes });
});
