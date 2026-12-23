// Four things Harbour Press would ask for, tried on main through the admin and the API. Empty file, server on :3000.
const BASE = 'http://127.0.0.1:3000';
const browser = () => { let cookie = ''; return async (path, form) => {
  const res = await fetch(BASE + path, { method: form ? 'POST' : 'GET', redirect: 'manual', headers: { cookie, ...(form ? { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' } : {}) }, body: form ? new URLSearchParams(form) : undefined });
  const set = res.headers.get('set-cookie'); if (set) cookie = set.split(';')[0];
  return { status: res.status, text: await res.text(), to: res.headers.get('location') };
}; };
const words = (html) => (/<main[\s\S]*<\/main>/.exec(html)?.[0] ?? html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
// every input of the entry form, as a browser would send it
const fieldsOf = (html) => {
  const form = /<form[^>]*action="\/admin\/types\/[^"]*entries[^"]*"[\s\S]*?<\/form>/.exec(html)[0];
  const out = {};
  for (const [tag] of form.matchAll(/<input[^>]*>/g)) { const n = /name="([^"]*)"/.exec(tag)?.[1]; if (!n || (/type="(checkbox|radio)"/.test(tag) && !/\schecked/.test(tag))) continue; out[n] = /value="([^"]*)"/.exec(tag)?.[1] ?? ''; }
  for (const [, n, v] of form.matchAll(/<textarea[^>]*name="([^"]*)"[^>]*>\n?([\s\S]*?)<\/textarea>/g)) out[n] = v;
  for (const [, n, inner] of form.matchAll(/<select[^>]*name="([^"]*)"[^>]*>([\s\S]*?)<\/select>/g)) out[n] = /<option value="([^"]*)"[^>]*selected/.exec(inner)?.[1] ?? '';
  return out;
};
const owner = browser();
await owner('/admin/login', { password: 'harbour-admin-pw' });
const f = (key, label, kind, more = {}) => ({ key, label, kind, required: false, ...more });
const types = [
  { key: 'section', label: 'Section', fields: [f('name', 'Name', 'text', { required: true })] },
  { key: 'article', label: 'Article', publishing: true, fields: [f('title', 'Title', 'text', { required: true }), f('section', 'Section', 'reference', { target: 'section' }), f('sponsored', 'Paid for', 'yes_no'), f('sponsor', 'Who paid', 'text'), f('body', 'Body', 'rich_text')] },
  { key: 'event', label: 'Event', fields: [f('name', 'Name', 'text', { required: true }), f('starts', 'Starts', 'date_time'), f('ends', 'Ends', 'date_time')] },
];
const loaded = await owner('/admin/load-types/yes', { file: JSON.stringify({ sallimmang: 8, types }), seen: JSON.stringify({ section: 0, article: 0, event: 0 }) });
if (loaded.status !== 303) throw new Error(words(loaded.text));
const made = await owner('/admin/tokens', [['name', 'website'], ['access', 'read+write'], ['types', 'section'], ['types', 'article'], ['types', 'event']]);
const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec(made.text)?.[1] ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made.text)[1];
const api = async (path, method = 'GET', body) => { const r = await fetch(`${BASE}/api/types${path}`, { method, headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) }); return { status: r.status, body: await r.json() }; };

const editor = async (name) => {
  const page = (await owner('/admin/people')).text;
  const res = await owner('/admin/people', { name, kind: 'editor', form: /name="form" value="([^"]+)"/.exec(page)[1] });
  const who = browser();
  await who(/\/admin\/link\/[A-Za-z0-9_-]+/.exec(res.text)[0], { password: 'correct horse 1', same: 'correct horse 1' });
  return who;
};
console.log('kinds of person:', [...(await owner('/admin/people')).text.matchAll(/name="kind" value="([^"]+)"|<option value="(owner|editor)"/g)].map((m) => m[1] ?? m[2]).join(', '));
const sport = await editor('Sports reporter');

const news = (await api('/section/entries', 'POST', { data: { name: 'News' } })).body;
const story = (await api('/article/entries', 'POST', { data: { title: 'Council votes on the pier', section: news.id, body: 'The council votes on Tuesday.' } })).body;
const at = `/admin/types/article/entries/${story.id}`;

// 1. see it on our site before it goes out
const form = (await sport(at)).text;
const action = /<form[^>]*action="(\/admin\/types\/article\/entries\/[^"]*)"/.exec(form)[1];
const buttons = [...form.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[0]);
const keep = buttons.find((b) => /Save, don/.test(b));
const press = {};
const kept = await sport(action, { ...fieldsOf(form), f_title: 'Council kills the pier', ...press });
console.log('1. save, don\'t publish:', kept.status);
console.log('   api title:', (await api(`/article/entries/${story.id}`)).body.data.title);
for (const q of ['preview=true', 'waiting=true']) console.log(`   ?${q}:`, (await api(`/article/entries/${story.id}?${q}`)).status);

// 2. rules across two boxes
const paid = await api('/article/entries', 'POST', { data: { title: 'Ten reasons to love ferries', sponsored: true } });
console.log('2. paid for, nobody named:', paid.status);
const ev = await api('/event/entries', 'POST', { data: { name: 'Regatta', starts: '2027-05-02T14:00', ends: '2027-05-02T11:00' } });
console.log('   ends 3 h before it starts:', ev.status);

// 3 and 4. a sports reporter and a news story
const again = (await sport(at)).text;
console.log('3. sports reporter on a news story, buttons:', [...again.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1].trim()).join(' / '), '| delete link:', /delete/i.test(again));
const pub = [...again.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[0]).find((b) => />\s*Publish\s*</.test(b));
const done = await sport(action, { ...fieldsOf(again), publish: '1' });
console.log('4. reporter presses Publish:', done.status, '-> api title:', (await api(`/article/entries/${story.id}`)).body.data.title);
