export async function makeToken(name, types = ['article', 'section'], access = 'read+write') {
  const BASE = 'http://127.0.0.1:3000';
  const form = { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' };
  const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: form, body: 'password=harbour-admin-pw' });
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const body = new URLSearchParams({ name, access });
  for (const t of types) body.append('types', t);
  const made = await (await fetch(BASE + '/admin/tokens', { method: 'POST', headers: { ...form, cookie }, body })).text();
  return (/>\s*([A-Za-z0-9_-]{32,})\s*</.exec(made) ?? /value="([A-Za-z0-9_-]{32,})"/.exec(made))[1];
}
