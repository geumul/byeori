// prints the README's step 2 commands: argv README, block number (0 mac/linux, 1 windows)
import { readFileSync } from 'node:fs';
const md = readFileSync(process.argv[2], 'utf8').replace(/\r\n/g, '\n');
const part = md.slice(md.indexOf('**2. Get'), md.indexOf('**3. Start'));
console.log([...part.matchAll(/```\n([\s\S]*?)```/g)][Number(process.argv[3])][1]);
