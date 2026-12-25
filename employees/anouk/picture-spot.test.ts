import { test } from 'node:test';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import sharp from 'sharp';
import type { Page } from 'playwright-core';
import * as C from './test/browser/chrome.ts';
import { withStore } from './test/server.ts';
import { createType } from './src/types.ts';
import { createEntry } from './src/entries.ts';
type Kit = { page: Page; pick: (name: string, click?: boolean) => Promise<void>; let: (n: number) => Promise<void>; say: (what: string) => Promise<void> };
const cases: [string, string, (k: Kit) => Promise<void>][] = [
  ['three in a row, one after the other', 'One.\n\nTwo.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); for (const n of [0, 1, 2]) { await pick('p' + n); await go(n); } }],
  ['two at once, first there first', 'One.\n\nTwo.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); await pick('p0'); await pick('p1'); await go(0); await go(1); }],
  ['two at once, second there first', 'One.\n\nTwo.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); await pick('p0'); await pick('p1'); await go(1); await go(0); }],
  ['in the second item of a list', '- a\n- b\n- c\n- d\n\nEnd.', async ({ page, pick, let: go }) => { await page.locator('.box li').nth(1).click(); await page.keyboard.press('End'); await pick('p0'); await go(0); }],
  ['caret in the middle of a paragraph, nothing typed', 'One two three.\n\nEnd.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('Home'); for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight'); await pick('p0'); await go(0); }],
  ['caret at the very start', 'One.\n\nTwo.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('Home'); await pick('p0'); await go(0); }],
  ['paragraph selected by three clicks', 'One.\n\nTwo.\n\nThree.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click({ clickCount: 3 }); await pick('p0'); await go(0); }],
  ['pavlo: empty line, then a fix in one', 'One.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); await page.keyboard.press('Enter'); await page.keyboard.type('Two.'); await page.keyboard.press('Enter'); await pick('p0'); await page.locator('.box p').first().click(); await page.keyboard.press('End'); await page.keyboard.type(' Fixed'); await go(0); await page.keyboard.type(' more'); }],
  ['picture, then type at once, then undo', 'One.', async ({ page, pick, let: go, say }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); await page.keyboard.type(' abc'); await pick('p0'); await go(0); await say('there'); await page.keyboard.press('Control+z'); await say('undo 1'); await page.keyboard.press('Control+z'); await say('undo 2'); await page.keyboard.press('Control+Shift+z'); await say('redo'); }],
  ['typed on, there, undo', 'One.', async ({ page, pick, let: go, say }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); await pick('p0'); await page.keyboard.type(' abc'); await go(0); await page.keyboard.type(' def'); await say('there'); await page.keyboard.press('Control+z'); await say('undo 1'); await page.keyboard.press('Control+z'); await say('undo 2'); }],
  ['never clicked in the box, then typed', 'One.', async ({ page, pick, let: go }) => { await pick('p0'); await go(0); await page.keyboard.type('typed'); }],
  ['by keyboard: Enter on the button, then typed', 'One.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); await page.getByRole('button', { name: 'Add picture' }).focus(); await pick('p0', false); await page.keyboard.type('typed on'); await go(0); await page.keyboard.type(' more'); }],
  ['picked paragraph deleted meanwhile', 'One.\n\nTwo.\n\nThree.', async ({ page, pick, let: go }) => { await page.locator('.box p').nth(1).click(); await page.keyboard.press('End'); await pick('p0'); for (let i = 0; i < 6; i++) await page.keyboard.press('Backspace'); await go(0); }],
  ['Enter in the middle meanwhile', 'One two.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); await pick('p0'); for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft'); await page.keyboard.press('Enter'); await go(0); }],
  ['picture, then type straight after', 'One.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); await pick('p0'); await go(0); await page.keyboard.type('NEXT'); }],
  ['caret in the caption of a card', 'One.', async ({ page, pick, let: go }) => { await page.locator('.box p').first().click(); await page.keyboard.press('End'); await pick('p0'); await go(0); await page.locator('.box figcaption').first().click(); await page.keyboard.type('cap'); await pick('p1'); await go(1); }],
];
test('cases', async (t) => {
  const path = join(mkdtempSync(join(tmpdir(), 'zz-')), 'd.sqlite');
  const ids = withStore(path, (store) => { createType(store, { label: 'Article', fields: [{ label: 'Title', kind: 'text', required: false }, { label: 'Body', kind: 'rich_text', required: false }] }); return cases.map(([, body]) => { const r = createEntry(store, 'article', { title: 'T', body }); if (!r.ok) throw new Error(JSON.stringify(r)); return r.entry.id; }); });
  const dir = mkdtempSync(join(tmpdir(), 'zzp-'));
  for (let i = 0; i < 3; i++) writeFileSync(join(dir, `p${i}.jpg`), await sharp({ create: { width: 40 + i, height: 30, channels: 3, background: { r: 200, g: 40 * i, b: 40 } } }).jpeg().toBuffer());
  const { page } = await C.open(t, path); await C.logIn(page); page.on('dialog', (d) => void d.accept().catch(() => {}));
  for (const [i, [name, , run]] of cases.entries()) {
    const gates: (() => void)[] = []; const order: string[] = [];
    await page.route('**/admin/types/article/fields/body/picture', async (route) => { const n = gates.length; await new Promise<void>((r) => gates.push(r)); const res = page.waitForResponse((r) => r.request() === route.request()); await route.continue(); order[n] = ((await (await res).json()) as { id?: string }).id ?? 'NONE'; });
    await page.goto(`/admin/types/article/entries/${ids[i]}`);
    const value = async () => { await page.waitForTimeout(400); let v = await page.evaluate("document.querySelector('[name=f_body]').value") as string; order.forEach((id, n) => (v = v.replaceAll(id, `P${n}`))); return JSON.stringify(v); };
    const pick = async (n: string, click = true) => { const had = gates.length; if (click) { const c = page.waitForEvent('filechooser'); await page.getByRole('button', { name: 'Add picture' }).click(); await (await c).setFiles(join(dir, n + '.jpg')); } else { const c = page.waitForEvent('filechooser'); await page.keyboard.press('Enter'); await (await c).setFiles(join(dir, n + '.jpg')); } await C.until(async () => gates.length > had); };
    const go = async (n: number) => { gates[n]!(); await C.until(async () => order[n] !== undefined && await page.locator(`.box [data-picture="${order[n]}"]`).count() === 1); };
    try { await run({ page, pick, let: go, say: async (w) => console.log(`   ${name} / ${w}: ${await value()}`) }); console.log(`${name}: ${await value()} | focus ${await page.evaluate("(document.activeElement?.className||document.activeElement?.tagName)")}`); } catch (e) { console.log(`${name}: FAILED ${String(e).split('\n')[0]} ${await value()}`); }
    await page.unroute('**/admin/types/article/fields/body/picture'); 
  }
});
