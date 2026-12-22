import { DatabaseSync } from 'node:sqlite'
type Mode = 'wal' | 'delete'
const mode = process.argv[2] as Mode
const db = new DatabaseSync(process.argv[3]!)
db.exec(`pragma journal_mode=${mode}; pragma synchronous=full; create table e(id text primary key, data text)`)
const ins = db.prepare('insert into e values(?,?)')
const t = performance.now()
for (let i = 0; i < 500; i++) ins.run(crypto.randomUUID(), JSON.stringify({ a: 'x'.repeat(1000) }))
console.log(mode, 'ms per save', ((performance.now() - t) / 500).toFixed(2))
process.kill(process.pid, 'SIGKILL')
