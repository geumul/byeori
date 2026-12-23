// preload: write the server's memory peak to ./peak.txt twice a second
import { readFileSync, writeFileSync } from 'node:fs';
const out = new URL('./peak.txt', import.meta.url);
setInterval(() => writeFileSync(out, /VmHWM:\s+\d+ kB/.exec(readFileSync('/proc/self/status', 'utf8'))[0]), 500).unref();
