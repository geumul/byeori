// As fuzz-clash-changes, with Ben and Ana both able to change or take out the same one.
const { changesHtml } = await import(process.argv[2] + '/src/clash-changes.ts');
let s = 7; const rnd = (k) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * k); };
let bad = 0, n = 0, lied = 0, both = 0; const W='abcdefghijklmnopqrstuvwxyz';
for (let r = 0; r < 20000; r++) {
  const theirs = [], yours = [], want = [], start = Array.from({ length: 30 }, (_, i) => Array.from({length:6},(_, k)=>W[i%26]+W[k]+i).join(' '));
  for (const p of start) {
    const b = rnd(12), a = rnd(6); // 0 changes, 1 takes out, else leaves
    if (b === 0) theirs.push(p + ' BEN'); else if (b !== 1) theirs.push(p);
    if (a === 0) yours.push(p + ' ANA'); else if (a !== 1) yours.push(p);
    const short = p.split(' ').slice(0,6).join(' ');
    if (b === 0) want.push(`${p} BEN${a < 2 ? '*' : ''}`);
    if (b === 1 && a !== 1) { want.push(`took out ${short}${a === 0 ? '*' : ''}`); if (a === 0) both++; }
  }
  if (want.length > 10) continue; n++;
  const j = (x) => x.join('\n\n');
  const h = String(changesHtml({ rich: true, start: j(start), theirs: j(theirs), yours: j(yours), who: 'Ben' }));
  if (want.length && /in yours already/.test(h)) lied++;
  const got = [...h.matchAll(/<li>(.*?)<\/li>/gs)].map(([, l]) => { const o = /took out “(.*?)”/.exec(l); return (o ? `took out ${o[1]}` : /<\/p><p>(.*?)<\/p>/s.exec(l)[1]) + (l.includes('You changed') ? '*' : ''); });
  if (JSON.stringify(got.sort()) !== JSON.stringify(want.sort()) && bad++ < 2) console.log('BAD', JSON.stringify({ want, got, h: h.slice(0,100) }));
}
console.log('bad', bad, 'of', n, '; said all is in yours when not:', lied, '; took out + reworded:', both);
