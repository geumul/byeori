// the admin's search over the website's 60,000 articles, alone and ten at once
const BASE = process.env.BASE ?? 'http://127.0.0.1:3000';
const login = await fetch(BASE + '/admin/login', { method: 'POST', redirect: 'manual', headers: { origin: BASE, 'sec-fetch-site': 'same-origin', 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ password: 'harbour-admin-pw' }) });
const cookie = login.headers.get('set-cookie').split(';')[0];
for (const [label, q] of [['nowhere', 'zzqxv'], ['nowhere, common letters', 'electionz qx'], ['common word', 'government'], ['two words', 'climate council'], ['korean, nowhere', '살림망'], ['accented', 'café']]) {
  for (const at of [1, 10]) {
    const runs = [];
    let found;
    for (let r = 0; r < 3; r++) {
      const s = performance.now();
      const pages = await Promise.all(Array.from({ length: at }, async () => (await fetch(`${BASE}/admin/types/article/entries?q=${encodeURIComponent(q)}`, { headers: { cookie } })).text()));
      runs.push(performance.now() - s);
      found = pages[0].replace(/<style[\s\S]*?<\/style>/, '').match(/[\d,]+ (of [\d,]+ )?(entries|entry|match\w*)[^<]*|No (entries|entry)[^<]*/i)?.[0];
    }
    console.log(label.padEnd(24), `x${at}`.padEnd(4), `${(Math.min(...runs) / 1000).toFixed(2)} s`, found);
  }
}
