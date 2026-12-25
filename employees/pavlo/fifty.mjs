import sharp from 'sharp';
import { readFileSync } from 'node:fs';
const token = readFileSync('token', 'utf8').trim();
const raw = Buffer.alloc(5600 * 4200 * 3); for (let i = 0; i < raw.length; i++) raw[i] = (Math.random() * 256) | 0;
let big; for (const q of [96, 90, 85, 80]) { big = await sharp(raw, { raw: { width: 5600, height: 4200, channels: 3 } }).jpeg({ quality: q }).toBuffer(); if (big.length < 25e6) break; }
console.log('each', (big.length / 1e6).toFixed(1), 'MB');
const s = Date.now();
const got = await Promise.all(Array.from({ length: 50 }, () => fetch('http://127.0.0.1:3000/api/types/article/fields/photo/pictures', { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: big }).then((r) => r.status, (e) => e.cause?.code ?? e.message)));
console.log(got.reduce((t, x) => ((t[x] = (t[x] ?? 0) + 1), t), {}), Date.now() - s, 'ms');
