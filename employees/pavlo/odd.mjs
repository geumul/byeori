// A handful of entries written the way people really write, for searching.
const BASE = 'http://127.0.0.1:3000';
const h = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
const cookie = (await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: h, body: new URLSearchParams({ password: 'harbour-admin-pw' }) })).headers.get('set-cookie').split(';')[0];
const form = new URLSearchParams({ name: 'odd', access: 'read+write' });
form.append('types', 'article'); form.append('types', 'person');
const token = />\s*([A-Za-z0-9_-]{32,})\s*</.exec(await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...h, cookie }, body: form })).text())[1];
const auth = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const post = async (type, data) => { const r = await fetch(`${BASE}/api/types/${type}/entries`, { method: 'POST', headers: auth, body: JSON.stringify({ data }) }); const j = await r.json(); if (!r.ok) throw new Error(JSON.stringify(j)); return j.id; };
const zoe = await post('person', { name: 'Zoë O’Quillfeather-Jones' });
const brien = await post('person', { name: "Siobhan O'Brackenridge" });
const bodies = [
  'The **un**believ*able* quillwort came back to the marsh.',
  "It wasn't the ferry’s fault, said the harbourmaster; it's the U.S.S. Vexillum that ran aground.",
  'Tickets cost £3.50, or 1,250 for the lot. Ring 01632 960983 or write to desk@zyxharbour.example.',
  'Read [the full minutes](https://zyxcouncil.example/minutes/quorum-2024.pdf) online.',
  'The re-opening of the co-operative on Saturday-morning.',
  'İskele yeniden açıldı. ΟΔΟΣ Straße STRASSE façade naïve café jalapeño Ærø Łódź',
  '부두에서 그물을 고쳤다. 살림망 축제가 열린다.',
  '東京の港で祭りがありました。',
  'ﬁshing with the ﬂeet, x² metres, ½ price, № 7, Ｆｕｌｌｗｉｄｔｈ wording',
  'snake_case file_name_v2 C++ C# .NET @harbourdesk #quillfest 24/7 9:30am 50% A&B <script>',
];
let i = 0;
for (const body of bodies) await post('article', { headline: `Odd one ${i++}`, body, writer: i % 2 ? zoe : brien });
console.log('added', bodies.length);
