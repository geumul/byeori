import sharp from 'sharp';
const [out, h, ...ids] = process.argv.slice(2);
const parts = []; let x = 0;
for (const id of ids) {
  const img = sharp(id); const m = await img.metadata();
  parts.push({ input: await img.extract({ left: 0, top: 0, width: m.width, height: Math.min(m.height, +h) }).toBuffer(), left: x, top: 0 });
  x += m.width + 24;
}
await sharp({ create: { width: x - 24, height: +h, channels: 3, background: '#d0006f' } }).composite(parts).png().toFile(out);
