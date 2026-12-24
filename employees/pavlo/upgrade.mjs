// Harbour Press moves up a version. `node upgrade.mjs before <db>` edits and deletes on the old one and writes down what's
// in the file; `after <db>` compares, adds 100 editors, logs them all in at once, has two edit one article, takes one out.
//   sallimmang running on BASE with PASSWORD for both. <db> is its file.
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const [step, db] = process.argv.slice(2);

const print = () => {
  const file = new DatabaseSync(db, { readOnly: true });
  const out = {};
  for (const { name } of file.prepare("select name from sqlite_master where type='table' and name not like 'sqlite%' order by name").all()) {
    const columns = file.prepare(`pragma table_info(${name})`).all().map((c) => c.name);
    const hash = createHash('sha256');
    let rows = 0;
    for (const row of file.prepare(`select * from ${name} order by ${columns.join(',')}`).iterate()) { hash.update(JSON.stringify(Object.values(row))); rows++; }
    out[name] = { rows, hash: hash.digest('hex').slice(0, 12), columns: columns.join(' ') };
  }
  file.close();
  return out;
};

const browser = () => {
  let cookie = '';
  return async (path, form) => {
    const start = performance.now();
    const res = await fetch(BASE + path, { method: form ? 'POST' : 'GET', redirect: 'manual', headers: { cookie, ...(form ? { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' } : {}) }, body: form ? new URLSearchParams(form) : undefined });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: res.status, text: await res.text(), to: res.headers.get('location'), ms: Math.round(performance.now() - start) };
  };
};
const main = (html) => (/<main>([\s\S]*)<\/main>/.exec(html)?.[1] ?? html).replace(/<style[\s\S]*?<\/style>|<select[\s\S]*?<\/select>|<textarea[\s\S]*?<\/textarea>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const owner = browser();
if (step !== 'print') await owner('/admin/login', { password: PASSWORD });

if (step === 'print') {
  writeFileSync(`${db}.before.json`, JSON.stringify(print()));
  console.log('file written down again');
} else if (step === 'before') {
  const form = new URLSearchParams({ name: 'newsroom script', access: 'read+write' });
  form.append('types', 'article');
  const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec((await owner('/admin/tokens', form)).text)[1];
  const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
  const { entries } = await (await fetch(`${BASE}/api/types/article/entries?limit=200`, { headers })).json();
  for (const e of entries.slice(0, 150)) await fetch(`${BASE}/api/types/article/entries/${e.id}`, { method: 'PATCH', headers, body: JSON.stringify({ version: e.version, data: { standfirst: 'Corrected. ' + e.data.standfirst } }) });
  for (const e of entries.slice(150)) await fetch(`${BASE}/api/types/article/entries/${e.id}?version=${e.version}`, { method: 'DELETE', headers });
  writeFileSync(`${db}.before.json`, JSON.stringify(print()));
  console.log('150 edited, 50 deleted, file written down');
} else {
  const before = JSON.parse(readFileSync(`${db}.before.json`));
  const after = print();
  for (const [table, was] of Object.entries(before)) {
    const is = after[table];
    console.log(`${table.padEnd(14)} ${String(was.rows).padStart(7)} -> ${String(is?.rows).padStart(7)} ${was.columns === is?.columns ? (was.hash === is?.hash ? 'same' : 'CHANGED') : `columns now: ${is?.columns}`}`);
  }

  const links = [];
  let start = Date.now();
  for (let i = 1; i <= 100; i++) {
    const page = (await owner('/admin/people')).text;
    const res = await owner('/admin/people', { name: `Editor ${i}`, kind: 'editor', form: /name="form" value="([^"]+)"/.exec(page)[1] });
    const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(res.text)?.[0];
    if (!link) throw new Error(`no link: ${res.status} ${main(res.text)}`);
    links.push(link);
  }
  console.log(`added 100 editors, one request each: ${Date.now() - start} ms. People page: ${((await owner('/admin/people')).text.length / 1024).toFixed(0)} KB`);

  // Monday 9:00: everybody opens their link and picks a password at once.
  const editors = links.map(() => browser());
  start = Date.now();
  const first = await Promise.all(editors.map((e, i) => e(links[i], { password: `correct horse ${i}`, same: `correct horse ${i}` })));
  const tally = (list) => JSON.stringify(list.reduce((t, r) => ((t[r.status] = (t[r.status] ?? 0) + 1), t), {}));
  console.log(`100 set a password at once: ${tally(first)} in ${Date.now() - start} ms`);
  const refused = first.find((r) => r.status !== 303);
  if (refused) console.log('  refused ones read:', main(refused.text).slice(0, 300));
  for (let i = 0; i < 100; i++) if (first[i].status !== 303) await editors[i](links[i], { password: `correct horse ${i}`, same: `correct horse ${i}` });

  const again = links.map(() => browser());
  start = Date.now();
  const logins = await Promise.all(again.map((e, i) => e('/admin/login', { name: `Editor ${i + 1}`, password: `correct horse ${i}` })));
  console.log(`100 log in at once: ${tally(logins)} in ${Date.now() - start} ms, slowest ${Math.max(...logins.map((r) => r.ms))} ms`);

  // Two editors, one article. One fixes the headline, the other the standfirst.
  const [ana, bo] = editors;
  const list = (await ana('/admin/types/article/entries')).text;
  const path = /\/admin\/types\/article\/entries\/[0-9a-f-]{36}/.exec(list)[0];
  const fields = async (who) => {
    const html = (await who(path)).text;
    const form = {};
    for (const [tag, name] of html.matchAll(/<input[^>]*name="([^"]+)"[^>]*>/g)) if (!/type="(file|checkbox|radio)"/.test(tag)) form[name] = /value="([^"]*)"/.exec(tag)?.[1] ?? '';
    for (const [, name, text] of html.matchAll(/<textarea[^>]*name="([^"]+)"[^>]*>([\s\S]*?)<\/textarea>/g)) form[name] = text.replace(/^\n/, '');
    for (const [, name, options] of html.matchAll(/<select[^>]*name="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)) form[name] = /value="([^"]*)" selected/.exec(options)?.[1] ?? '';
    return form;
  };
  const [a, b] = [await fields(ana), await fields(bo)];
  const saved = await ana(path, { ...a, f_headline: 'Ferry back on Monday' });
  const second = await bo(path, { ...b, f_standfirst: 'The council says the slipway is fixed.' });
  console.log(`first save ${saved.status}, second save ${second.status}`);
  console.log('  second editor reads:', main(second.text).slice(0, 600));
  console.log('  earlier saves say:', main((await ana(`${path}/saves`)).text).slice(0, 300));

  // Editor 2 leaves.
  const people = (await owner('/admin/people')).text;
  const id = new RegExp('href="/admin/people/(\\d+)"[^>]*>\\s*(?:<[^>]+>\\s*)*Editor 2<').exec(people)?.[1];
  if (!id) throw new Error('could not find Editor 2 on the People page');
  await owner(`/admin/people/${id}/out`, { out: 'yes' });
  const next = await bo('/admin/types/article/entries');
  console.log(`taken out, their next click: ${next.status} ${next.to}; log in again: ${(await browser()('/admin/login', { name: 'Editor 2', password: 'correct horse 1' })).status}`);
}
