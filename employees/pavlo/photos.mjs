// Can the photos move in? The API can't take one, so: a script posting the admin's own entry form, like a person would.
//   SHARP=<path to sharp> node photos.mjs [how many]     sallimmang running on BASE, on Harbour Press
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const PASSWORD = process.env.PASSWORD ?? 'harbour-admin-pw';
const { default: sharp } = await import(process.env.SHARP);
const n = Number(process.argv[2] ?? 100);
const login = await fetch(`${BASE}/admin/login`, { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' }, body: `password=${PASSWORD}` });
const cookie = login.headers.get('set-cookie').split(';')[0];
const noise = Buffer.alloc(3000 * 2000 * 3); for (let i = 0; i < noise.length; i += 97) noise[i] = i % 255;
const jpeg = await sharp(noise, { raw: { width: 3000, height: 2000, channels: 3 } }).jpeg({ quality: 85 }).toBuffer();

const list = await (await fetch(`${BASE}/admin/types/article/entries`, { headers: { cookie } })).text();
const ids = [...new Set([...list.matchAll(/\/admin\/types\/article\/entries\/([0-9a-f-]{36})/g)].map((m) => m[1]))].slice(0, n);
const start = performance.now();
let ok = 0, first;
for (const id of ids) {
  const path = `${BASE}/admin/types/article/entries/${id}`;
  const html = await (await fetch(path, { headers: { cookie } })).text();
  const main = /<main>([\s\S]*)<\/main>/.exec(html)[1];
  const body = new FormData();
  for (const [tag, name] of main.matchAll(/<input[^>]*name="([^"]+)"[^>]*>/g)) if (!/type="(file|checkbox|radio)"/.test(tag)) body.append(name, /value="([^"]*)"/.exec(tag)?.[1] ?? '');
  for (const [, name, text] of main.matchAll(/<textarea[^>]*name="([^"]+)"[^>]*>([\s\S]*?)<\/textarea>/g)) body.append(name, text.replace(/^\n/, ''));
  for (const [, name, options] of main.matchAll(/<select[^>]*name="([^"]+)"[^>]*>([\s\S]*?)<\/select>/g)) body.append(name, /value="([^"]*)" selected/.exec(options)?.[1] ?? '');
  const box = /<input[^>]*type="file"[^>]*>/.exec(main)[0];
  body.append(/name="([^"]+)"/.exec(box)[1], new Blob([jpeg], { type: 'image/jpeg' }), 'photo.jpg');
  const res = await fetch(path, { method: 'POST', redirect: 'manual', headers: { cookie, origin: BASE }, body });
  if (res.status === 303) ok++;
  else first ??= `${res.status} ${(await res.text()).replace(/[\s\S]*<main>/, '').replace(/<select[\s\S]*?<\/select>|<textarea[\s\S]*?<\/textarea>|<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 400)}`;
}
const seconds = (performance.now() - start) / 1000;
console.log(`${ok} of ${ids.length} saved, ${(jpeg.length / 1024).toFixed(0)} KB each going in, ${(seconds / ids.length * 1000).toFixed(0)} ms each, so 36,000 would be ${(seconds / ids.length * 36000 / 3600).toFixed(1)} hours`);
if (first) console.log('first refusal:', first);
