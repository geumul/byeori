const { changesHtml } = await import(process.argv[2] + '/src/clash-changes.ts');
// Ben changes, adds, takes out random paragraphs, Ana changes others: the list has to be exactly Ben's.
let s = 5; const rnd = (k) => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return Math.floor((s / 4294967296) * k); }; let bad = 0, n = 0;
for (let r = 0; r < 20000; r++) {
  const start = Array.from({ length: 30 }, (_, i) => `P${i}.`), theirs = [], yours = [], want = [];
  for (const p of start) { const x = rnd(20);
    if (x === 0) { theirs.push(`${p} BEN`); yours.push(p); want.push(`${p} BEN`); } else if (x === 1) { theirs.push(p, `NEW${p.replace("P","Q")}`); yours.push(p); want.push(`NEW${p.replace("P","Q")}`); } else if (x === 2) { yours.push(p); want.push(`took out ${p}`); } else if (x === 3) { theirs.push(p); yours.push(`${p} ANA`); } else if (x === 4) { theirs.push(`${p} BEN`); yours.push(`${p} ANA`); want.push(`${p} BEN*`); } else { theirs.push(p); yours.push(p); } }
  if (want.length === 0 || want.length > 10) continue; n++;
  const h = changesHtml({ rich: true, start: start.join('\n\n'), theirs: theirs.join('\n\n'), yours: yours.join('\n\n'), who: 'Ben' }).toString();
  const got = [...h.matchAll(/<li>(.*?)<\/li>/gs)].map(([, l]) => /took out “(.*?)”/.exec(l) ? `took out ${/took out “(.*?)”/.exec(l)[1]}` : /<\/p><p>(.*?)<\/p>/s.exec(l)[1] + (l.includes('You changed') ? '*' : ''));
  if (JSON.stringify([...got].sort()) !== JSON.stringify([...want].sort()) && bad++ < 3) console.log('BAD', JSON.stringify({ want, got }));
}
console.log('bad', bad, 'of', n);
