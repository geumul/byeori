import { writeFileSync } from 'node:fs';
import { BASE, browser, as, press, main } from './lib.mjs';
const DUE = process.argv[2], MAIN = process.argv[3];
const box = (p) => p.locator('[contenteditable=true]').first();
const time = async (p) => { await press(p, 'Publish later'); await p.fill('[name=f_when]', DUE); await press(p, 'Set the time'); };
const write = async (p, head) => { await p.goto(`${BASE}/admin/types/article/entries/new`); await p.fill('[name=f_headline]', head); await box(p).click(); await p.keyboard.type('Text of ' + head); await p.fill('[name=f_published]','2026-12-25'); await time(p); return p.url().split('?')[0]; };
const urls = {};
// Editor 5 sets the exclusive
let p = await as(5);
urls.main = `${BASE}/admin/types/article/entries/${MAIN}`;
await p.goto(urls.main); await time(p);
console.log('--- after setting\n' + (await main(p)).slice(0, 500));
// Editor 6 fixes a word in it, not knowing much about times
const sub = await as(6);
await sub.goto(urls.main); await sub.fill('[name=f_standfirst]', 'Held until six. (sub-edited)');
console.log('buttons the sub has:', (await sub.locator('main button.main, main form button[name]').allInnerTexts()).join(' | '));
await press(sub, "Save, don't publish");
console.log('--- sub after save\n' + (await main(sub)).slice(0, 300));
// Editor 7 sets one and is let go before it goes
urls.leaver = await write(await as(7), 'LEAVER: profile of the harbour master');
// Editor 8 sets one and pulls it
const eight = await as(8);
urls.pulled = await write(eight, 'PULLED: lawyers are still reading this one');
await eight.getByRole('button', { name: 'Take the time off' }).or(eight.getByRole('link', { name: 'Take the time off' })).first().click();
await eight.waitForTimeout(800);
console.log('--- take the time off\n' + (await main(eight)).slice(0, 400));
if (await eight.getByRole('button', { name: 'Take the time off' }).count()) await press(eight, 'Take the time off');
const t = Date.now();
for (let n = 9; n <= 45; n++) { const q = await as(n); await write(q, `MORNING ${n}: ${['tides','ferry','market','council'][n%4]} for the six o'clock batch`); await q.context().close(); }
console.log(`37 more written and set in ${((Date.now()-t)/1000).toFixed(0)} s`);
writeFileSync('urls.json', JSON.stringify(urls));
await browser.close();
