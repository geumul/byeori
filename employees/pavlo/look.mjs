const BASE = 'http://127.0.0.1:3000';
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' }, body: 'password=harbour-admin-pw' });
const cookie = login.headers.get('set-cookie').split(';')[0];
for (const path of process.argv.slice(2)) {
  const s = Date.now();
  const h = await (await fetch(BASE + path, { headers: { cookie } })).text();
  console.log('==', path, `${Date.now() - s} ms`);
  const m = /<main[^>]*>([\s\S]*)<\/main>/.exec(h)[1];
  console.log(m.replace(/<(select|style|script)[\s\S]*?<\/\1>/g, '').replace(/<a [^>]*href="([^"]*)"[^>]*>/g, ' [$1] ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(-1200));
}
