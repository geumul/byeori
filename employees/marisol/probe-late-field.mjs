// A field of each kind added while the entry form is open, through the server, for #127: <checkout>
const root = process.argv[2];
const { openStore } = await import(root + '/src/store.ts'); const { buildApp } = await import(root + '/src/app.ts');
const { createType, changeType } = await import(root + '/src/types.ts'); const { updateEntry } = await import(root + '/src/entries.ts');
const { mkdtempSync } = await import('node:fs');
const store = openStore(mkdtempSync(process.env.TMPDIR + '/l-') + '/d.sqlite'); const app = buildApp({ store, password: 'pw', wrongGuessDelayMs: 0 }); await app.ready();
const H = { host: 'x', origin: 'http://x', 'content-type': 'application/x-www-form-urlencoded' };
const r = await app.inject({ method: 'POST', url: '/admin/login', headers: H, payload: 'password=pw' }); H.cookie = String(r.headers['set-cookie']).split(';')[0];
const F = (label, kind, more = {}) => ({ label, kind, required: false, ...more });
console.log(createType(store, { label: 'Person', fields: [F('Name', 'text')] }).ok); const ana = store.createEntry('person', { name: 'Ana' }).id;
const un = (s) => s.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&amp;', '&');
function boxes(html) { const f = new Map(); const form = html.slice(html.indexOf('<h1'));
  for (const m of form.matchAll(/<input([^>]*)>/g)) { const n = /name="([^"]*)"/.exec(m[1])?.[1]; if (!n || n.startsWith('file_') ) continue; if (/type="(checkbox|radio)"/.test(m[1]) && !/ checked/.test(m[1])) continue; f.set(n, un(/value="([^"]*)"/.exec(m[1])?.[1] ?? '')); }
  for (const m of form.matchAll(/<textarea([^>]*)>([^]*?)<\/textarea>/g)) f.set(/name="([^"]*)"/.exec(m[1])[1], un(m[2]).replace(/^\n/, ''));
  for (const m of form.matchAll(/<select([^>]*)>([^]*?)<\/select>/g)) f.set(/name="([^"]*)"/.exec(m[1])[1], /<option value="([^"]*)"[^>]* selected/.exec(m[2])?.[1] ?? /<option value="([^"]*)"/.exec(m[2])?.[1] ?? '');
  return f; }
const kinds = { text: 'x', long_text: 'a\nb', number: 3, date: '2027-01-01', date_time: '2027-01-01T09:05', yes_no: true, choice: 'soup', reference: ana, picture: null };
let n = 0;
for (const [kind, value] of Object.entries(kinds)) for (const back of ['lists', 'refused']) for (const saved of [true, false]) {
  const label = `Dish ${'abcdefghijklmnopqrstuvwxyzABCDEFGH'[n++]}${n}`; const made = createType(store, { label, fields: [F('Title', 'text'), F('Price', 'number'), F('Day', 'date')] }); const key = made.type.key;
  const { id } = store.createEntry(key, { title: 'Dal', price: 9 }); const url = `/admin/types/${key}/entries/${id}`;
  const f = boxes((await app.inject({ url, headers: H })).body); f.set('f_title', 'MINE'); f.delete('undefined');
  const more = kind === 'choice' ? { choices: [{ label: 'Soup' }] } : kind === 'reference' ? { target: 'person' } : {};
  const t = store.getType(key); const ch = changeType(store, key, { label, version: t.version, fields: [...t.fields.map((x) => ({ from: x.key, key: x.key, label: x.label, kind: x.kind, required: false })), F('Extra', kind, more)] });
  if (!ch.ok) { console.log('no field', kind, JSON.stringify(ch).slice(0, 200)); continue; }
  const w = updateEntry(store, key, id, 1, { price: 12, ...(saved && value !== null ? { extra: value } : {}) }, 'admin'); if (!w.ok) { console.log('no write', kind, JSON.stringify(w).slice(0, 200)); continue; }
  if (back === 'lists') f.set('lists', '1'); else f.set('f_day', 'soon');
  const p = await app.inject({ method: 'POST', url, headers: H, payload: new URLSearchParams([...f]).toString() });
  const g = boxes(p.body); g.delete('lists'); if (back === 'refused') g.set('f_day', '2027-02-02');
  const s = await app.inject({ method: 'POST', url, headers: H, payload: new URLSearchParams([...g]).toString() }); const d = store.getEntry(key, id).data;
  const good = s.statusCode === 303 && d.title === 'MINE' && d.price === 12 && (!saved || value === null || d.extra === value);
  console.log(good ? 'ok ' : 'BAD', kind, back, saved ? 'filled' : 'empty', p.statusCode, s.statusCode, good ? '' : JSON.stringify(d) + [...g].join(' | '));
}
await app.close(); store.close();
