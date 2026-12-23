// README "To update sallimmang": install the old release, use it, unpack the new one over it, start it again.
// node upgrade-walk.mjs <old tag> <new tag>
import { createRequire } from 'node:module';
import { execSync, spawn } from 'node:child_process';
import { mkdirSync, readdirSync } from 'node:fs';
const [from, to] = process.argv.slice(2);
const dir = `${process.env.TMPDIR}/up-${Date.now()}`;
mkdirSync(dir);
const { chromium } = createRequire(process.env.TMPDIR + '/pw/package.json')('playwright-core');
const sh = (c) => execSync(c, { cwd: dir, stdio: ['ignore', 'pipe', 'pipe'] }).toString();
const install = (tag) => {
  sh(`gh release download ${tag} --repo geumul/sallimmang --pattern sallimmang.tar.gz --clobber`);
  sh('tar -xf sallimmang.tar.gz && cd sallimmang && npm install --silent');
};
let server;
let said = '';
const start = async () => {
  said = '';
  server = spawn('node', ['src/main.ts'], { cwd: dir + '/sallimmang', env: { ...process.env, SALLIMMANG_PASSWORD: 'pick-one' } });
  server.stdout.on('data', (d) => (said += d));
  server.stderr.on('data', (d) => (said += d));
  await new Promise((r) => setTimeout(r, 2000));
};
const stop = async () => {
  server.kill('SIGINT');
  await new Promise((r) => setTimeout(r, 800));
};

const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' });
const p = await (await b.newContext({ viewport: { width: 700, height: 500 } })).newPage();
const A = 'http://127.0.0.1:3000/admin';
const settle = async () => { await p.waitForLoadState(); await p.waitForTimeout(400); };
const press = async (name) => { await p.getByRole('button', { name }).click(); await settle(); };
const follow = async (name) => { await p.getByRole('link', { name }).first().click(); await settle(); };
const text = () => p.locator('body').innerText();

install(from);
await start();
await p.goto(A);
await p.fill('input[type=password]', 'pick-one');
await p.keyboard.press('Enter'); await settle();
await follow('Make a type');
await p.fill('[name=type_label]', 'Recipe');
await p.fill('[name=new_label_0]', 'Title');
await press('Make type');
await follow('Entries of this type');
await follow('Add an entry');
await p.locator('form input:not([type=hidden])').first().fill('Dal');
await press('Add entry');
await stop();

install(to);
await start();
console.log('SERVER SAID\n' + said);
console.log('FILES', readdirSync(dir + '/sallimmang').filter((f) => f.includes('sqlite')));
await p.goto(A + '/types/recipe/entries');
await settle();
console.log('OLD TAB', p.url(), '\n' + (await text()));
if (await p.locator('input[type=password]').count()) {
  await p.fill('input[type=password]', 'pick-one');
  await p.keyboard.press('Enter'); await settle();
  await p.goto(A + '/types/recipe/entries');
}
console.log('ENTRIES\n' + (await text()));
await p.goto(A + '/people');
console.log('PEOPLE\n' + (await text()));
await stop();
await b.close();
