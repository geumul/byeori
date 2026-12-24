import sharp from 'sharp';
import { statSync, mkdirSync } from 'node:fs';
const H = 2140, W = 1040, pad = 32;
const pane = async (n, left) => {
  const png = await sharp(`../shot/${n}.png`).extract({ left: 0, top: 0, width: W, height: H }).toBuffer();
  const line = Buffer.from(`<svg width="${W}" height="${H}"><rect x="1" y="1" width="${W-2}" height="${H-2}" fill="none" stroke="#9aa5a6" stroke-width="2"/></svg>`);
  return { input: await sharp(png).composite([{ input: line }]).png().toBuffer(), left, top: 0 };
};
const full = await sharp({ create: { width: W * 2 + pad, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([await pane('list', 0), await pane('form', W + pad)]).png().toBuffer();
mkdirSync('docs', { recursive: true });
await sharp(full).resize(1600).png({ palette: true, quality: 95, effort: 9 }).toFile('docs/admin.png');
console.log(statSync('docs/admin.png').size);
await sharp('docs/admin.png').resize(900).toFile('../shot/preview.png');
