// node probe-stray.mjs <checkout>: odd names after the ?, HEAD, preflight, bodies on DELETE (#126 rule 13). Needs nothing.
import { mkdtempSync } from 'node:fs'; import { join, resolve } from 'node:path'; import http from 'node:http';
const S = resolve(process.argv[2], 'src'); const { buildApp } = await import(S + '/app.ts'), { openStore } = await import(S + '/store.ts'), { issueToken } = await import(S + '/tokens.ts');
const st = openStore(join(mkdtempSync(process.env.TMPDIR + '/s-'), 'd.db')); st.createType({ key: 'recipe', label: 'Recipe', fields: [{ key: 'name', label: 'Name', kind: 'text', required: true, hidden: false }] });
const { secret } = issueToken(st, { name: 'x', access: 'read+write', types: 'every' }), { secret: ro } = issueToken(st, { name: 'r', access: 'read', types: 'every' });
const app = buildApp({ store: st, password: 'pw' }); await app.listen({ host: '127.0.0.1', port: 0 }); const port = app.server.address().port;
const call = (method, path, body, headers = {}) => new Promise((r) => { const q = http.request({ port, host: '127.0.0.1', method, path, headers: { authorization: 'Bearer ' + secret, ...(body ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) } : {}), ...headers } }, (s) => { let t = ''; s.on('data', (d) => (t += d)); s.on('end', () => { console.log(`${method} ${path.replace('/api/types/recipe/entries', '…').slice(0, 60)} ${body ?? ''} => ${s.statusCode} cors=${s.headers['access-control-allow-origin']} ${t.slice(0, 150)}`); r(t); }); }); q.end(body); });
const E = '/api/types/recipe/entries', id = st.createEntry('recipe', { name: 'Dal' }).id, one = `${E}/${id}`;
for (const p of ['?limit=5', '?data.name=Dal', '?x=1']) await call('HEAD', E + p); await call('HEAD', one); await call('HEAD', '/api/types?x=1');
for (const q of ['?', '?&&', '?=1', '?__proto__=1', '?constructor', '?x[]=1', '?%zz=1', '?a%20b=1', '?%3Cb%3E=1', '?version=1', '?' + 'y'.repeat(3000) + '=1']) await call('GET', one + q);
await call('POST', E + '?data=1', '{"data":{"name":"n"}}'); await call('POST', E, '{"data":{"name":"n"},"dry_run":true}'); await call('POST', E + '?dry_run=1', 'not json');
await call('PATCH', one + '?version=1', '{"version":1,"data":{}}'); await call('PATCH', one, '{"version":1,"data":{},"dry_run":true}');
await call('OPTIONS', one + '?x=1', undefined, { origin: 'http://a.test', 'access-control-request-method': 'GET' }); await call('OPTIONS', one + '?x=1'); await call('PUT', one + '?x=1');
await call('GET', one + '?x=1', undefined, { origin: 'http://a.test', authorization: 'Bearer ' + ro });
await call('GET', '/api?x=1'); await call('GET', '/health?x=1'); await call('GET', '/api/types/nope/entries?x=1'); await call('GET', '/api/types/nope?x=1');
await call('DELETE', one + '?version=1&version=2'); await call('DELETE', one + '?Version=1'); await call('DELETE', one + '?version=1', '{"dry_run":true}'); console.log('left:', [...st.allEntries('recipe')].length);
await app.close(); st.close();
