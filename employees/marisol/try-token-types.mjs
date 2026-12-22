// node try-token-types.mjs <sallimmang checkout, schema 2>: the migration on the token-types issue against a real old file, plus whether
// Fastify knows :type before the body is read. Delete once the real migration's merged.
import { DatabaseSync } from 'node:sqlite'; import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; import { createRequire } from 'node:module';
const co = resolve(process.argv[2]); const { openStore, SCHEMA_VERSION } = await import(join(co, 'src/store.ts')); console.log('schema before', SCHEMA_VERSION);
const f = join(mkdtempSync(join(process.env.TMPDIR, 'tt-')), 'a.db'); const s = openStore(f);
for (const k of ['guest', 'empty']) s.createType({ key: k, label: k, fields: [] }); s.createEntry('guest', {}); const t = s.createToken({ name: 'old', hash: 'h', access: 'read' }); s.close();
const db = new DatabaseSync(f); db.exec('PRAGMA foreign_keys = ON');
db.exec(`BEGIN IMMEDIATE;
ALTER TABLE token ADD COLUMN every_type INTEGER NOT NULL DEFAULT 0 CHECK (every_type IN (0, 1));
UPDATE token SET every_type = 1;
CREATE TABLE token_type (
  token INTEGER NOT NULL REFERENCES token(id) ON DELETE CASCADE,
  type TEXT NOT NULL REFERENCES type(key) ON UPDATE CASCADE,
  PRIMARY KEY (token, type)
) WITHOUT ROWID;
PRAGMA user_version = 3; COMMIT;`);
console.log('old token', { ...db.prepare('SELECT * FROM token').get() });
const id = db.prepare("INSERT INTO token (name, hash, access, created) VALUES ('new','h2','read','x')").run().lastInsertRowid; for (const k of ['guest', 'empty']) db.prepare('INSERT INTO token_type VALUES (?, ?)').run(id, k);
db.exec("UPDATE type SET key = 'renamed' WHERE key = 'empty'"); console.log('after a rename', db.prepare('SELECT type FROM token_type').all().map((r) => r.type), 'every_type of a new one', db.prepare('SELECT every_type FROM token WHERE id = ?').get(id).every_type);
try { db.prepare("INSERT INTO token_type VALUES (?, 'nope')").run(id); } catch (e) { console.log('unknown type:', e.message); }
db.prepare('DELETE FROM token WHERE id = ?').run(id); console.log('rows left after deleting it', db.prepare('SELECT count(*) n FROM token_type').get().n, 'fk check', db.prepare('PRAGMA foreign_key_check').all().length); db.close();
try { openStore(f); } catch (e) { console.log('old code, new file:', e.message.slice(-180)); }
const app = createRequire(join(co, 'package.json'))('fastify')(); app.addHook('onRequest', async (q) => { console.log('onRequest', q.method, q.params, 'body', q.body); }); app.post('/types/:type/entries', async () => 1); await app.inject({ method: 'POST', url: '/types/a%5Fb/entries', payload: { a: 1 } });
