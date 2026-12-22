// Every kind: field brought back while the form was open, refused save, fix, save again. Stored value has to survive.
// Copy into test/ of a sallimmang checkout, `node --test test/probe-form-kinds.test.ts`. HOST etc. as in admin-entries.test.ts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildApp } from '../src/app.ts';
import { openStore } from '../src/store.ts';
const H = { host: 'localhost:3000', origin: 'http://localhost:3000', 'content-type': 'application/x-www-form-urlencoded' };
const kinds: [string, unknown, object?][] = [
  ['text', 'a "b" <c>'], ['text', 'two\nlines'], ['long_text', '\n\nstarts blank\n'], ['long_text', 'crlf\r\nkept'], ['number', 0], ['number', 9007199254740991], ['number', -0.1],
  ['yes_no', false], ['yes_no', true], ['date', '2024-02-29'],
  ['choice', 'soup', { choices: [{ key: 'soup', label: 'Soup', hidden: false }, { key: 'main', label: 'Main', hidden: false }] }],
  ['reference', 'SELF', { target: 'recipe' }],
];
const un = (s: string) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
for (const [kind, value, more] of kinds) for (const key of ['x', 'constructor']) test(`${kind} ${JSON.stringify(value)} ${key}`, async () => {
  const store = openStore(join(mkdtempSync(join(tmpdir(), 'pk-')), 'd.sqlite'));
  const f = (hidden: boolean): any => [{ key: 'title', label: 'Title', kind: 'text', required: true, hidden: false }, { key, label: 'X', kind, required: false, hidden, ...more }];
  store.createType({ key: 'recipe', label: 'Recipe', fields: f(false) });
  const app = buildApp({ store, password: 'p', wrongGuessDelayMs: 0 });
  const cookie = String((await app.inject({ method: 'POST', url: '/admin/login', headers: H, payload: 'password=p' })).headers['set-cookie']).split(';')[0]!;
  const other = store.createEntry('recipe', { title: 'Other' });
  const v = value === 'SELF' ? other.id : value;
  const e = store.createEntry('recipe', Object.fromEntries([['title', 'Soup'], [key, v]]));
  store.updateType('recipe', { label: 'Recipe', fields: f(true) });
  store.updateType('recipe', { label: 'Recipe', fields: f(false) });
  const url = `/admin/types/recipe/entries/${e.id}`;
  const post = (form: Record<string, string>) => app.inject({ method: 'POST', url, headers: { ...H, cookie }, payload: new URLSearchParams(form).toString() });
  const r = await post({ version: '1', f_title: '' });
  assert.equal(r.statusCode, 422);
  const n = `f_${key}`;
  const box = r.body.match(new RegExp(`<textarea[^>]*name="${n}"[^>]*>\\n([^<]*)</textarea>`))?.[1]
    ?? (r.body.match(new RegExp(`<select[^>]*name="${n}"[^>]*>(.*?)</select>`, 's'))?.[1]?.match(/value="([^"]*)" selected/)?.[1])
    ?? r.body.match(new RegExp(`<input[^>]*name="${n}"[^>]*value="([^"]*)"`))?.[1];
  const s = await post({ version: '1', f_title: 'Soup', [n]: un(box ?? '').replace(/\r?\n/g, '\r\n') });
  assert.equal(s.statusCode, 303);
  const d = store.getEntry('recipe', e.id)!.data;
  assert.deepEqual(Object.hasOwn(d, key) ? d[key] : 'GONE', v);
  await app.close(); store.close();
});
