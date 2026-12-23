// Screenshots multtae's page in each state, no sallimmang needed (a fake client). Same setup as walk.mjs, then:
// node employees/yusra/multtae-walk.mjs <tag>. Pictures land in work/shots. Also reports sideways scroll and blocked CSS.
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
const require = createRequire(process.env.TMPDIR + '/pw/x.js');
const { chromium } = require('playwright-core');
const root = '/home/runner/work/byeori/byeori/work';
const repo = process.env.REPO ?? root + '/multtae';
const { createHandler } = await import(repo + '/src/app.ts');
const out = root + '/shots';
mkdirSync(out, { recursive: true });
const tag = process.argv[2] ?? 'now';
const e = (day, title, place) => ({ id: day + title, day, title, place });
const some = [
  e('2026-12-23', 'Knot class for beginners', 'Harbour Hall'),
  e('2026-12-23', 'Net mending evening', undefined),
  e('2026-12-24', 'Carols on the pier', 'North Pier'),
  e('2026-12-27', '새해 준비 장터', '마을회관'),
  e('2027-01-09', 'Averylongeventtitlewithoutanyspacesatallbecausesomebodypastedanaddressinhere', 'https://example.org/averylongplacenamewithoutanyspacesatallinit'),
];
let mode = 'some';
const client = {
  async upcoming({ from, to }) {
    if (mode === 'down') return { ok: false, reason: 'probe' };
    const events = mode === 'none' ? [] : some.filter((x) => x.day >= from && (!to || x.day <= to));
    return { ok: true, events, more: mode === 'more' };
  },
};
const handler = createHandler({ client, today: () => '2026-12-23', log: () => {} });
const srv = createServer((q, s) => void handler(q, s));
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`;
const states = [['list', 'some', '/'], ['day', 'some', '/?day=2026-12-24'], ['nomatch', 'some', '/?day=2026-12-30&place=Harbour%20Hall'],
  ['empty', 'none', '/'], ['down', 'down', '/?place=Harbour%20Hall'], ['past', 'some', '/?day=2026-12-01'], ['more', 'more', '/']];
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  for (const [w, scheme] of [[1100, 'light'], [375, 'light'], [1100, 'dark'], [375, 'dark']]) {
    const p = await b.newPage({ viewport: { width: w, height: 760 }, colorScheme: scheme });
    p.on('console', (m) => m.type() === 'error' && console.log('CONSOLE', m.text()));
    for (const [name, m, path] of states) {
      mode = m;
      await p.goto(base + path);
      await p.screenshot({ path: `${out}/${tag}-${name}-${w}${scheme === 'dark' ? '-dark' : ''}.png`, fullPage: true });
      const sw = await p.evaluate(() => document.documentElement.scrollWidth);
      if (sw > w) console.log('OVERFLOW', name, w, sw);
    }
    await p.close();
  }
} finally {
  await b.close();
  srv.close();
}
console.log('done');
