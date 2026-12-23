// Take-out page with a lot of people behind one, and how long it takes: <checkout> [people] [links]
const [root, n = '500', links = '5000'] = process.argv.slice(2);
const { openStore } = await import(root + '/src/store.ts');
const { buildApp } = await import(root + '/src/app.ts');
const P = await import(root + '/src/people.ts');
const { mkdtempSync, writeFileSync } = await import('node:fs');
const store = openStore(mkdtempSync(process.env.TMPDIR + '/m-') + '/d.sqlite');
const app = buildApp({ store, password: 'correct horse', wrongGuessDelayMs: 0 }); await app.ready();
const headers = { host: 'x', origin: 'http://x', 'content-type': 'application/x-www-form-urlencoded' };
const r = await app.inject({ method: 'POST', url: '/admin/login', headers, payload: 'password=correct+horse' });
headers.cookie = String(r.headers['set-cookie']).split(';')[0];
const ids = [];
let k = 0;
const use = (who, by) => { const h = `l${k++}`; store.invite(who, h, by); store.acceptInvite(h, 'x'); };
store.transaction(() => {
  for (let i = 0; i < +n; i++) { ids.push(P.addPerson(store, { name: i === 0 ? 'Ana' : `Person with a name ${i}`, kind: 'owner' }).person.id); use(ids[i], i === 0 ? null : ids[(i / 3) | 0]); }
  while (k < +links) use(ids[1 + (k % (+n - 1))], ids[k % 7]);
});
for (let i = 0; i < 3; i++) {
  const t = performance.now(); const page = await app.inject({ url: `/admin/people/${ids[0]}/out`, headers });
  console.log(page.statusCode, (performance.now() - t).toFixed(1), 'ms', page.body.length, 'bytes', (page.body.match(/name="person"/g) ?? []).length, 'boxes');
}
// Everybody ticked.
const t = performance.now();
const form = new URLSearchParams({ out: 'yes' }); for (const id of ids.slice(1)) form.append('person', id);
const done = await app.inject({ method: 'POST', url: `/admin/people/${ids[0]}/out`, headers, payload: form.toString() });
console.log('all ticked', done.statusCode, (performance.now() - t).toFixed(1), 'ms, address', done.headers.location?.length, 'still in', store.listPeople().filter((p) => !p.out).length);
if (done.statusCode === 303) console.log('after', (await app.inject({ url: done.headers.location, headers })).statusCode);
await app.close(); store.close();
