import { createRequire } from 'node:module';
const { chromium } = createRequire(new URL('./sallimmang/package.json', import.meta.url))('playwright-core');
export const BASE='http://127.0.0.1:3000';
export const browser = await chromium.launch({ channel: 'chrome' });
export const as = async (n) => {
  const p = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.goto(`${BASE}/admin/login`); await p.fill('[name=name]',`Editor ${n}`); await p.fill('[name=password]',`correct horse ${n-1}`); await p.press('[name=password]','Enter'); await p.waitForURL(/\/admin$/);
  return p;
};
export const press = (p, name) => Promise.all([p.waitForNavigation(), p.getByRole('button', { name, exact: true }).last().click()]);
export const main = async (p) => (await p.locator('main').innerText()).replace(/\n{2,}/g,'\n');
