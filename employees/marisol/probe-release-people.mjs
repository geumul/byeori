// For probe-release.yml, as .github/probe/people.mjs, after photo.mjs: Ana lets Owen in, Owen makes Sam a link. Ana and Owen
// out, Owen back in with a new password, Sam's link dead. In Chrome, by the buttons.
import { createRequire } from 'node:module'; import { join } from 'node:path';
const { chromium } = createRequire(join(process.cwd(), '..', 'x.js'))('playwright-core'); const c = await chromium.launch({ channel: 'chrome' });
const b = 'http://127.0.0.1:3000'; const words = async (p) => (await p.locator('main').innerText()).replace(/\s+/g, ' ');
const need = (ok, what) => { console.log(ok ? 'ok ' : 'BAD', what); if (!ok) process.exitCode = 1; };
const fresh = async () => { const p = await (await c.newContext()).newPage(); p.setDefaultTimeout(15000); return p; };
const add = async (p, name) => { await p.goto(b + '/admin/people'); await p.fill('#name', name); await p.check('#kind_owner'); await p.getByRole('button', { name: 'Add and make a link' }).click(); return p.inputValue('#link'); };
const choose = async (link, password) => { const p = await fresh(); await p.goto(link); if (!(await p.locator('#same').count())) return { p, dead: true }; await p.fill('#password', password); await p.fill('#same', password); await p.getByRole('button', { name: 'Set password' }).click(); await p.waitForURL(/password=set/); return { p }; };
try {
  const boss = await fresh(); await boss.goto(b + '/admin'); await boss.fill('#password', 'pick-one'); await boss.click('button');
  const { p: ana } = await choose(await add(boss, 'Ana'), 'a long password'); need(/Your password is set/.test(await words(ana)), 'Ana is in');
  const { p: owen } = await choose(await add(ana, 'Owen'), 'a long password'); const sam = await add(owen, 'Sam');
  await boss.goto(b + '/admin/people'); await boss.getByRole('link', { name: 'Ana' }).click(); await boss.getByRole('button', { name: 'Take out Ana' }).click();
  await boss.getByLabel(/Take out Owen too/).check(); console.log(await words(boss)); await boss.getByRole('button', { name: 'Take out Ana' }).click();
  await boss.waitForURL(/out=1/); need(/Ana is taken out/.test(await words(boss)), 'Ana is out');
  await ana.goto(b + '/admin'); need(/login/.test(ana.url()), 'and logged out'); await owen.goto(b + '/admin'); need(/login/.test(owen.url()), 'Owen too');
  need((await choose(sam, 'a long password')).dead, "Sam's link is dead");
  await boss.goto(b + '/admin/people'); await boss.getByRole('link', { name: 'Owen' }).click(); await boss.check('#kind_owner'); await boss.getByRole('button', { name: 'Let Owen back in' }).click();
  await choose(await boss.inputValue('#link'), 'only Owen knows it');
  const p = await fresh(); const logIn = async (word) => { await p.goto(b + '/admin/login'); await p.fill('#name', 'Owen'); await p.fill('#password', word); await p.getByRole('button', { name: 'Log in' }).click(); await p.waitForLoadState(); };
  await logIn('a long password'); need(/don't go together/.test(await words(p)), 'the old password is dead'); await p.waitForTimeout(1500);
  await logIn('only Owen knows it'); await p.waitForURL(/\/admin\/?$/); need(true, 'the new one works');
} finally { await c.close(); }
