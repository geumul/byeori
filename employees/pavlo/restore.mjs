// Harbour Press loses a day and puts last night's copy back (README, "Put it on a server").
//   node restore.mjs before    accounts and tokens as they stand before the night's copy
//   node restore.mjs day       the day after it: somebody leaves, a token is deleted, editors work
//   node restore.mjs after     after the copy is back: what still works
// sallimmang behind the https proxy on BASE, NODE_EXTRA_CA_CERTS for its certificate. State in ./restore.json.
import { readFileSync, writeFileSync } from 'node:fs';
const BASE = process.env.BASE ?? 'https://localhost:8443';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const step = process.argv[2];
const browser = () => {
  let cookie = '';
  return async (path, form) => {
    const res = await fetch(BASE + path, { method: form ? 'POST' : 'GET', redirect: 'manual', headers: { cookie, ...(form ? { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' } : {}) }, body: form ? new URLSearchParams(form) : undefined });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: res.status, text: await res.text(), to: res.headers.get('location'), cookie: set };
  };
};
const text = (html) => (/<main[^>]*>([\s\S]*)<\/main>/.exec(html)?.[1] ?? html).replace(/<(select|script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const owner = browser();
const login = await owner('/admin/login', { password: PASSWORD });
if (login.status !== 303) throw new Error(`owner login ${login.status}`);
const addPerson = async (name, password) => {
  const page = (await owner('/admin/people')).text;
  const res = await owner('/admin/people', { name, kind: 'editor', form: /name="form" value="([^"]+)"/.exec(page)[1] });
  const link = /\/admin\/link\/[A-Za-z0-9_-]+/.exec(res.text)?.[0];
  console.log(`  ${name}: link shown as ${/https?:\/\/[^\s"<]*\/admin\/link\//.exec(res.text)?.[0]?.replace(/admin.*/, '') ?? '(no address)'}`);
  await browser()(link, { password, same: password });
};
const makeToken = async (name, access) => {
  const res = await owner('/admin/tokens', { name, access, types: 'article' });
  return />\s*([A-Za-z0-9_-]{32,})\s*</.exec(res.text)[1];
};
const api = (token, path, init = {}) => fetch(BASE + '/api' + path, { ...init, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' } });
const count = async () => (await (await api(state.website, '/types/article/entries?limit=1')).json()).entries[0];
const tryLogin = async (name, password) => (await browser()('/admin/login', { name, password })).status;
const tryToken = async (token) => (await api(token, '/types/article/entries?limit=1')).status;
let state = step === 'before' ? {} : JSON.parse(readFileSync('restore.json'));

if (step === 'before') {
  for (const n of ['Rosa Quay', 'Sam Orr', 'Tam Frost']) await addPerson(n, `${n} pass phrase`);
  state.website = await makeToken('website', 'read');
  state.freelancer = await makeToken('freelancer import', 'read+write');
} else if (step === 'day') {
  // Sam leaves in a hurry. The freelancer's token turns up in a public repo.
  const people = (await owner('/admin/people')).text;
  const id = new RegExp('href="/admin/people/(\\d+)"[^>]*>\\s*(?:<[^>]+>\\s*)*Sam Orr<').exec(people)[1];
  console.log('  take out Sam', (await owner(`/admin/people/${id}/out`, { out: 'yes' })).status, 'login now', await tryLogin('Sam Orr', 'Sam Orr pass phrase'));
  const list = (await owner('/admin/tokens')).text;
  const ids = [...list.matchAll(/\/admin\/tokens\/(\d+)\/revoke/g)].map((m) => m[1]);
  for (const t of ids) {
    const page = (await owner(`/admin/tokens/${t}/revoke`)).text;
    if (!page.includes('freelancer import')) continue;
    const made = /name="made" value="([^"]+)"/.exec(page)[1];
    console.log('  delete freelancer token', (await owner(`/admin/tokens/${t}/revoke`, { made })).status, 'token now', await tryToken(state.freelancer));
  }
  const { entries } = await (await api(state.website, '/types/article/entries?limit=40')).json();
  const writer = await makeToken('newsroom', 'read+write');
  for (const e of entries.slice(0, 30)) await api(writer, `/types/article/entries/${e.id}`, { method: 'PATCH', body: JSON.stringify({ version: e.version, data: { standfirst: 'Updated on the day. ' + e.data.standfirst } }) });
  const fresh = await (await api(writer, '/types/article/entries', { method: 'POST', body: JSON.stringify({ data: { headline: 'Storm shuts the harbour' } }) })).json();
  state.edited = { id: entries[0].id, standfirst: 'Updated on the day. ' + entries[0].data.standfirst };
  state.fresh = fresh.id;
  console.log('  30 edited, 1 new');
} else {
  console.log('  Sam Orr (taken out after the copy) logs in:', await tryLogin('Sam Orr', 'Sam Orr pass phrase'), '(303 = in)');
  console.log('  freelancer token (deleted after the copy) reads:', await tryToken(state.freelancer));
  console.log('  website token reads:', await tryToken(state.website));
  console.log('  new story from the day:', (await api(state.website, `/types/article/entries/${state.fresh}`)).status);
  const e = await (await api(state.website, `/types/article/entries/${state.edited.id}`)).json();
  console.log('  edit from the day kept:', e.data.standfirst === state.edited.standfirst, 'version', e.version);
  for (const path of ['/admin', '/admin/people', '/admin/tokens']) console.log(`\n## ${path}\n` + text((await owner(path)).text).slice(0, 900));
}
writeFileSync('restore.json', JSON.stringify(state));
