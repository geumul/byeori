// probe-later.mjs <absolute checkout>: Publish later over HTTP (#378): what the page says when a waiting change was replaced, thrown away and a script saved since, Back and a typo fixed after Publish later on a new entry, and a time in the hour that comes twice.
const [co] = process.argv.slice(2); const { mkdtempSync } = await import('node:fs'); const m = (f) => import(`${co}/src/${f}`);
const { openStore } = await m('store.ts'), { createType } = await m('types.ts'), { buildApp } = await m('app.ts'), { createEntry, updateEntry } = await m('entries.ts'), P = await m('publishing.ts');
const s = openStore(mkdtempSync(process.env.TMPDIR + '/pl-') + '/a.db');
createType(s, { label: 'Story', publishing: true, fields: [{ label: 'Title', kind: 'text', required: true }, { label: 'Price', kind: 'number', required: false }] });
const app = buildApp({ store: s, password: 'pw', wrongGuessDelayMs: 0 }); await app.ready(); let cookie = '';
const send = async (method, url, sent) => { const r = await app.inject({ method, url, payload: sent && new URLSearchParams(sent).toString(), headers: { cookie, ...(sent && { 'content-type': 'application/x-www-form-urlencoded', 'sec-fetch-site': 'same-origin' }) } }); return { status: r.statusCode, to: String(r.headers.location ?? ''), page: r.payload, set: r.headers['set-cookie'] }; };
cookie = String((await send('POST', '/admin/login', { password: 'pw' })).set).split(';')[0];
const un = (t) => t.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const words = (p) => un((/<main[\s\S]*<\/main>/.exec(p)?.[0] ?? p).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
const formAt = (page, has) => { const f = [...page.matchAll(/<form method="post"[^>]*action="([^"]*)"[^>]*>[\s\S]*?<\/form>/g)].find(([w, a]) => un(a).endsWith(has)); if (!f) throw new Error('no form ' + has + words(page).slice(0, 400)); const o = {}; for (const [t] of f[0].matchAll(/<(?:input|textarea)[^>]*>/g)) { const n = / name="([^"]*)"/.exec(t)?.[1]; if (n) o[n] = un(/ value="([^"]*)"/.exec(t)?.[1] ?? ''); } return { action: un(f[1]), sent: o }; };
const post = async (page, has, more) => { const f = formAt(page, has); return send('POST', f.action, { ...f.sent, ...more }); };
const go = async (r) => (r.status === 303 ? send('GET', r.to) : r); const L = '/admin/types/story/entries';
const pad = (n) => String(n).padStart(2, '0'), at = (min) => { const d = new Date(Date.now() + min * 60000); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
{ // 1
  const e = createEntry(s, 'story', { title: 'Ferry', price: 1 }).entry, own = `${L}/${e.id}`;
  let p = await go(await post((await send('GET', own)).page, e.id, { f_title: 'Ferry B', later: '1' })); p = await go(await post(p.page, '/time', { f_when: at(60) }));
  const old = p.page; console.log('1 set:', words(old).slice(0, 330));
  await go(await post(old, e.id, { f_title: 'Ferry C' })); const w = s.getWaiting('story', e.id); P.throwAway(s, 'story', e.id, w.version); updateEntry(s, 'story', e.id, e.version, { price: 2 });
  console.log('1 old page takes the time off; it never went out:', words((await go(await post(old, '/time/off'))).page).slice(0, 260)); }
{ // 2
  const page = (await send('GET', `${L}/new`)).page; const before = s.waitingIds('story').length; const f = { action: L, sent: {} }; for (const [t] of page.matchAll(/<(?:input|textarea)[^>]*>/g)) { const n = / name="([^"]*)"/.exec(t)?.[1]; if (n) f.sent[n] = un(/ value="([^"]*)"/.exec(t)?.[1] ?? ''); }
  const a = await send('POST', f.action, { ...f.sent, f_title: 'Harbuor', later: '1' }); const b = await send('POST', f.action, { ...f.sent, f_title: 'Harbour', later: '1' });
  console.log(a.status, b.status, words(b.page).slice(0, 300)); console.log('2 new, Publish later, Back, typo fixed, Publish later:', a.to, b.to, 'entries more:', s.waitingIds('story').length - before);
  const c = await send('POST', f.action, { ...f.sent, f_title: 'Harbour 3', publish: '1' }); console.log('  and with Publish:', c.status, c.to, s.waitingIds('story').length - before); }
{ // 3
  const e = createEntry(s, 'story', { title: 'Night' }).entry; P.unpublish(s, 'story', e.id); const { dayTimeAt, momentOf } = await m('day-time.ts');
  const second = new Date('2027-11-07T06:30:00Z'); console.log('3', process.env.TZ, second.toISOString(), '->', dayTimeAt(second), '->', momentOf(dayTimeAt(second)).toISOString()); }
await app.close(); process.exit(0);
